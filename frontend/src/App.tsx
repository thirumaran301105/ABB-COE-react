import { Canvas } from '@react-three/fiber'
import { Sky } from '@react-three/drei'
import { XR, createXRStore, TeleportTarget } from '@react-three/xr'
import { Building } from './building/Building'
import { Player } from './navigation/Player'
import { Hud } from './dashboard/Panel'
import { useStore } from './store'

const xr = createXRStore()
export default function App() {
  const teleportTo = useStore((s) => s.teleportTo)
  return (
    <>
      <Canvas shadows camera={{ fov: 70, near: 0.05, far: 300, position: [-9.446, 1.7, 18.586] }}
        onClick={() => { const c = document.querySelector('canvas'); if (c && document.pointerLockElement !== c) c.requestPointerLock?.() }}>
        <XR store={xr}>
          <color attach="background" args={['#cfd8de']} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[20, 25, 10]} intensity={1.1} castShadow shadow-mapSize={[2048, 2048]} />
          <Sky sunPosition={[50, 40, 20]} /><hemisphereLight args={[0xffffff, 0x556070, 1.2]} />
          <Building />
          <TeleportTarget onTeleport={(p) => teleportTo(p.x, p.z)}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15, 0.001, 6]} visible={false}><planeGeometry args={[60, 40]} /><meshBasicMaterial /></mesh>
          </TeleportTarget>
          <Player />
        </XR>
      </Canvas>
      <Hud onVR={() => xr.enterVR().catch(() => alert('WebXR / VR headset not available in this browser. Use desktop mode.'))} />
    </>
  )
}
