import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { layout, type Seg } from '../layout'
import { useStore } from '../store'
import { Robot } from '../robotics/Robot'


/** Label drawn on a local canvas texture (no font download, works offline and in VR). */
function Text({ position, children, fontSize = 0.35, color = '#fff' }: { position: [number, number, number]; children: React.ReactNode; fontSize?: number; color?: string; outlineWidth?: number; outlineColor?: string }) {
  const text = String(Array.isArray(children) ? children.join('') : children)
  const tex = useMemo(() => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d')!
    g.font = 'bold 64px system-ui, sans-serif'
    cv.width = Math.ceil(g.measureText(text).width) + 40; cv.height = 96
    g.fillStyle = '#11151b'; g.fillRect(0, 0, cv.width, cv.height)
    g.fillStyle = color === '#fff' ? '#fff' : color; g.font = 'bold 64px system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillText(text, 20, 50)
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { t, ratio: cv.width / cv.height }
  }, [text, color])
  const h = fontSize * 1.2
  return <sprite position={position} scale={[h * tex.ratio, h, 1]}><spriteMaterial map={tex.t} /></sprite>
}

const CREAM = '#f0d9b9'
const H = layout.wallHeight

function Wall({ s }: { s: Seg }) {
  const [x0, z0] = s.a, [x1, z1] = s.b
  const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2
  const rot: [number, number, number] = [0, -ang, 0]
  if (s.kind === 'mesh') return (
    <group position={[mx, 0, mz]} rotation={rot}>
      <mesh position={[0, 1.0, 0]}><boxGeometry args={[len, 1.85, 0.03]} /><meshStandardMaterial color="#8c9298" transparent opacity={0.28} /></mesh>
      {Array.from({ length: Math.max(1, Math.ceil(len / 1.5)) + 1 }, (_, i) => i).map((i, _k, a) => <mesh key={i} position={[-len / 2 + (len * i) / (a.length - 1), 1, 0]}><boxGeometry args={[0.08, 2, 0.08]} /><meshStandardMaterial color="#f2b200" /></mesh>)}
    </group>)
  if (s.kind === 'glass') return (
    <group position={[mx, 0, mz]} rotation={rot}>
      <mesh position={[0, H / 2, 0]}><boxGeometry args={[len, H, 0.03]} /><meshStandardMaterial color="#a8dcff" transparent opacity={0.25} depthWrite={false} /></mesh>
      {[0.04, H - 0.04].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[len, 0.08, 0.16]} /><meshStandardMaterial color="#2a2e33" /></mesh>)}
    </group>)
  if (s.kind === 'wall') return <mesh position={[mx, H / 2, mz]} rotation={rot}><boxGeometry args={[len, H, 0.12]} /><meshStandardMaterial color={CREAM} roughness={0.9} /></mesh>
  // frost / window: solid sill, frosted band, clear glass above, as in the hallway rooms
  const top = Math.min(2.9, H - 0.3)
  return (
    <group position={[mx, 0, mz]} rotation={rot}>
      <mesh position={[0, 0.45, 0]}><boxGeometry args={[len, 0.9, 0.12]} /><meshStandardMaterial color={CREAM} /></mesh>
      <mesh position={[0, 1.35, 0]}><boxGeometry args={[len, 0.9, 0.04]} /><meshStandardMaterial color="#cfe0dc" transparent opacity={0.8} /></mesh>
      <mesh position={[0, (1.8 + top) / 2, 0]}><boxGeometry args={[len, top - 1.8, 0.03]} /><meshStandardMaterial color="#a8dcff" transparent opacity={0.25} depthWrite={false} /></mesh>
      <mesh position={[0, (top + H) / 2, 0]}><boxGeometry args={[len, H - top, 0.12]} /><meshStandardMaterial color={CREAM} /></mesh>
    </group>)
}
function Door({ d }: { d: (typeof layout.doors)[number] }) {
  const rot: [number, number, number] = [0, d.across ? 0 : Math.PI / 2, 0]
  if (d.type === 'shutter') return <group position={[d.x, 0, d.z]} rotation={rot}><mesh position={[0, 2.4, 0]}><boxGeometry args={[d.w + 0.3, 0.3, 0.4]} /><meshStandardMaterial color="#9aa1a9" /></mesh><Text position={[0, 2.9, 0.6]} fontSize={0.25} color="#222">Shutter</Text></group>
  return (
    <group position={[d.x, 0, d.z]} rotation={rot}>
      <mesh position={[0, (2.1 + H) / 2, 0]}><boxGeometry args={[d.w, H - 2.1, 0.12]} /><meshStandardMaterial color={CREAM} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * (d.w / 2 - 0.03), 1.05, 0]}><boxGeometry args={[0.06, 2.1, 0.16]} /><meshStandardMaterial color="#1b1d1f" /></mesh>)}
      <mesh position={[0, 2.1, 0]}><boxGeometry args={[d.w, 0.06, 0.16]} /><meshStandardMaterial color="#1b1d1f" /></mesh>
    </group>)
}
/** all furniture boxes merged into one mesh per colour (headset friendly) */
function Furniture() {
  const meshes = useMemo(() => {
    const by = new Map<string, THREE.BufferGeometry[]>()
    for (const [x, y, z, w, h, d, c, rot] of layout.boxes) {
      const g = new THREE.BoxGeometry(w, h, d); if (rot) g.rotateY(rot); g.translate(x, y, z)
      if (!by.has(c)) by.set(c, []); by.get(c)!.push(g)
    }
    return [...by].map(([c, l]) => ({ c, geo: mergeGeometries(l)! }))
  }, [])
  return <>{meshes.map((m) => <mesh key={m.c} geometry={m.geo} castShadow><meshStandardMaterial color={m.c} roughness={0.85} /></mesh>)}</>
}
export function Building() {
  const select = useStore((s) => s.select), selected = useStore((s) => s.selected)
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#6b7078" /></mesh>
      {layout.floors.map((f, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[(f[0] + f[2]) / 2, 0.002, (f[1] + f[3]) / 2]}><planeGeometry args={[f[2] - f[0], f[3] - f[1]]} /><meshStandardMaterial color={f[4]} roughness={0.5} /></mesh>)}
      {layout.paths.map((p, i) => <group key={i}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(p[0] + p[2]) / 2, 0.004, (p[1] + p[3]) / 2]}><planeGeometry args={[p[2] - p[0] + 0.4, p[3] - p[1] + 0.4]} /><meshStandardMaterial color="#f0b52a" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(p[0] + p[2]) / 2, 0.006, (p[1] + p[3]) / 2]}><planeGeometry args={[p[2] - p[0], p[3] - p[1]]} /><meshStandardMaterial color="#6dbf2f" roughness={0.3} /></mesh></group>)}
      {layout.ceilings.map((c, i) => <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[(c.x0 + c.x1) / 2, H, (c.z0 + c.z1) / 2]}><planeGeometry args={[c.x1 - c.x0, c.z1 - c.z0]} /><meshBasicMaterial color={c.color} /></mesh>)}
      {layout.walls.map((w, i) => <Wall key={i} s={w} />)}
      {layout.edgeFences.map((w, i) => <Wall key={'e' + i} s={w} />)}
      {layout.doors.map((d, i) => <Door key={i} d={d} />)}
      {layout.fences.map((f, i) => <group key={i}><Wall s={{ a: [f.x0, (f.z0 + f.z1) / 2], b: [f.x1, (f.z0 + f.z1) / 2], kind: 'mesh' }} /><Text position={[(f.x0 + f.x1) / 2, 2.3, (f.z0 + f.z1) / 2]} fontSize={0.25} color="#ff7a00">{'Fence slot ' + (i + 1)}</Text></group>)}
      {layout.workstations.map((c) => (
        <group key={c.id}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[c.cx, 0.012, c.cz]}><planeGeometry args={[c.w - 0.2, c.d - 0.2]} /><meshBasicMaterial color={selected === c.id ? '#ff0f00' : '#ffc400'} transparent opacity={selected === c.id ? 0.3 : 0.22} /></mesh>
          <group position={[c.cx, 0, c.cz]} onClick={(e) => { e.stopPropagation(); select(c.id) }}><Robot id={c.id} /></group>
          <Text position={[c.cx, H - 0.9, c.cz]} fontSize={0.38} color="#fff" outlineWidth={0.03} outlineColor="#11151b">{c.name}</Text>
        </group>
      ))}
      {layout.roomLabels.map((r, i) => <Text key={i} position={[r.x, H - 0.4, r.z]} fontSize={0.34} color="#fff" outlineWidth={0.03} outlineColor="#11151b">{r.name}</Text>)}
      <Furniture />
    </group>
  )
}
