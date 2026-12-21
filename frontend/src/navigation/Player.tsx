import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { allWalls, layout } from '../layout'
import { useStore } from '../store'

const R = 0.3, SPEED = 3.2
const walls = allWalls()
function push(p: THREE.Vector3) {
  for (const [x0, z0, x1, z1] of walls) {
    const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz
    const t = Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.z - z0) * dz) / l2))
    const cx = x0 + t * dx, cz = z0 + t * dz, ex = p.x - cx, ez = p.z - cz, d = Math.hypot(ex, ez)
    const need = R + 0.1
    if (d < need && d > 1e-6) { p.x = cx + (ex / d) * need; p.z = cz + (ez / d) * need }
  }
}
/** First-person controller: WASD + mouse (pointer lock), wall/fence collision, E to interact. Desktop only; VR uses teleport. */
export function Player() {
  const { camera, gl } = useThree()
  const keys = useRef(new Set<string>())
  const yaw = useRef(layout.start.yaw), pitch = useRef(0)
  const pos = useRef(new THREE.Vector3(layout.start.x, 1.7, layout.start.z))
  const lastTp = useRef(0), acc = useRef(0)
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      keys.current.add(e.code)
      if (e.code === 'KeyE') {
        const p = pos.current; let best: string | null = null, bd = 6
        for (const c of layout.workstations) { const d = Math.hypot(c.cx - p.x, c.cz - p.z); if (d < bd) { bd = d; best = c.id } }
        useStore.getState().select(best)
      }
      if (e.code === 'Escape') useStore.getState().select(null)
    }
    const ku = (e: KeyboardEvent) => keys.current.delete(e.code)
    const mm = (e: MouseEvent) => { if (document.pointerLockElement !== gl.domElement) return
      yaw.current -= e.movementX * 0.0022; pitch.current = Math.max(-1.4, Math.min(1.4, pitch.current - e.movementY * 0.0022)) }
    const lc = () => useStore.getState().setLocked(document.pointerLockElement === gl.domElement)
    addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('mousemove', mm)
    document.addEventListener('pointerlockchange', lc)
    return () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('mousemove', mm); document.removeEventListener('pointerlockchange', lc) }
  }, [gl])
  useFrame((_, dt) => {
    const tp = useStore.getState().teleport
    if (tp && tp.n !== lastTp.current) { lastTp.current = tp.n; pos.current.set(tp.x, 1.7, tp.z) }
    if (gl.xr.isPresenting) return
    const k = keys.current, f = (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0), s = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0)
    const sp = SPEED * (k.has('ShiftLeft') ? 1.8 : 1) * Math.min(dt, 0.05)
    const sy = Math.sin(yaw.current), cy = Math.cos(yaw.current)
    pos.current.x += (-sy * f + cy * s) * sp; pos.current.z += (-cy * f - sy * s) * sp
    push(pos.current); push(pos.current)
    camera.position.copy(pos.current); camera.rotation.set(pitch.current, yaw.current, 0, 'YXZ')
    acc.current += dt
    if (acc.current > 0.1) { acc.current = 0; useStore.getState().setPlayer({ x: pos.current.x, z: pos.current.z, yaw: yaw.current }) }
  })
  return null
}
