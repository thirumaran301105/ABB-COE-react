import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store'
import { HOME, jointsAt, DURATION } from './sim'

const D = Math.PI / 180
const orange = '#ff3b00'
function Link({ len, r = 0.09, color = orange }: { len: number; r?: number; color?: string }) {
  return <mesh position={[0, len / 2, 0]} castShadow><cylinderGeometry args={[r, r * 1.15, len, 20]} /><meshStandardMaterial color={color} roughness={0.4} metalness={0.3} /></mesh>
}
/** Generic 6-axis arm with APPROXIMATE geometry (not the real ABB CAD model). One simulated robot per cell. */
export function Robot({ id }: { id: string }) {
  const g = useRef<THREE.Group[]>([])
  const t = useRef(0)
  const selected = useStore((s) => s.selected)
  const set = (i: number) => (el: THREE.Group | null) => { if (el) g.current[i] = el }
  useFrame((_, dt) => {
    const st = useStore.getState()
    const active = st.selected === id
    if (!active) { if (st.sim === 'idle') return }
    let j = HOME
    if (active && st.sim !== 'idle') {
      if (st.sim === 'running') t.current = (t.current + dt) % DURATION
      j = jointsAt(t.current)
      st.setJoints(j)
    } else if (active) { t.current = 0; j = HOME }
    else return
    const [a, b, c, d, e, f] = j.map((x) => x * D)
    if (!g.current[0]) return
    g.current[0].rotation.y = a; g.current[1].rotation.z = b; g.current[2].rotation.z = c
    g.current[3].rotation.y = d; g.current[4].rotation.z = e; g.current[5].rotation.y = f
  })
  const lastReset = useRef(0)
  useFrame(() => {
    const s = useStore.getState()
    const tick = s.resetTick + s.homeTick
    if (tick !== lastReset.current) { lastReset.current = tick; t.current = 0
      g.current.forEach((o, i) => { if (!o) return; o.rotation.set(0, 0, 0) }) }
  })
  return (
    <group>
      <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[0.8, 0.5, 0.8]} /><meshStandardMaterial color="#444" /></mesh>
      <group ref={set(0)} position={[0, 0.5, 0]}>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.22, 0.25, 0.4, 24]} /><meshStandardMaterial color={orange} /></mesh>
        <group ref={set(1)} position={[0, 0.4, 0.12]}>
          <Link len={0.7} />
          <group ref={set(2)} position={[0, 0.7, 0]}>
            <Link len={0.65} r={0.075} />
            <group ref={set(3)} position={[0, 0.65, 0]}>
              <Link len={0.2} r={0.06} color="#ddd" />
              <group ref={set(4)} position={[0, 0.2, 0]}>
                <Link len={0.15} r={0.05} />
                <group ref={set(5)} position={[0, 0.15, 0]}>
                  <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.07, 0.07, 0.1, 16]} /><meshStandardMaterial color="#222" /></mesh>
                  <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.05, 0.2, 0.05]} /><meshStandardMaterial color="#888" /></mesh>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
      {selected === id && <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.8, 0.9, 40]} /><meshBasicMaterial color="#ff0f00" /></mesh>}
    </group>
  )
}
