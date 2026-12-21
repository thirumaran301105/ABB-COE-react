import { Suspense, useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { layout, labels } from '../layout'
import { useStore } from '../store'
import { Robot } from '../robotics/Robot'

const GLB = import.meta.env.BASE_URL + 'lab.glb'
/** The building itself is the exact scene exported from the user's vr-lab (walls, glass, doorways, floors, furniture, murals). */
function Lab() {
  const { scene } = useGLTF(GLB)
  useMemo(() => scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = false; o.receiveShadow = false } }), [scene])
  return <primitive object={scene} />
}
function Labels() {
  const items = useMemo(() => labels.map((l) => {
    const img = new Image(); const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace
    img.onload = () => { t.needsUpdate = true }; img.src = l.png
    return { ...l, t }
  }), [])
  return <>{items.map((l, i) => <sprite key={i} position={l.p} scale={[l.s[0], l.s[1], 1]}><spriteMaterial map={l.t} depthWrite={false} /></sprite>)}</>
}
export function Building() {
  const select = useStore((s) => s.select), selected = useStore((s) => s.selected)
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#6b7078" /></mesh>
      <Suspense fallback={null}><Lab /></Suspense>
      <Labels />
      {layout.workstations.map((c) => (
        <group key={c.id}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[c.cx, 0.02, c.cz]}><planeGeometry args={[c.w - 0.3, c.d - 0.3]} /><meshBasicMaterial color={selected === c.id ? '#ff0f00' : '#ffc400'} transparent opacity={selected === c.id ? 0.3 : 0.12} depthWrite={false} /></mesh>
          <group position={[c.cx, 0, c.cz]} onClick={(e) => { e.stopPropagation(); select(c.id) }}><Robot id={c.id} /></group>
        </group>
      ))}
    </group>
  )
}
