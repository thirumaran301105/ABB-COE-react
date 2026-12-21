import { layout, bounds } from '../layout'
import { useStore } from '../store'

const box: React.CSSProperties = { background: 'rgba(20,22,26,.88)', border: '1px solid #444', borderRadius: 6, padding: 10, color: '#eee', fontSize: 13 }
const btn: React.CSSProperties = { padding: '6px 10px', margin: 2, border: 0, borderRadius: 4, background: '#e0001b', color: '#fff', cursor: 'pointer', fontWeight: 600 }

export function MiniMap() {
  const p = useStore((s) => s.player)
  const S = 6, ox = -bounds.x0 + 1, oz = -bounds.z0 + 1
  const px = (x: number) => (x + ox) * S, pz = (z: number) => (z + oz) * S
  return (
    <svg width={(bounds.x1 - bounds.x0 + 2) * S} height={(bounds.z1 - bounds.z0 + 2) * S} style={{ ...box, padding: 0 }}>
      {layout.walls.map((w, i) => <line key={i} x1={px(w.a[0])} y1={pz(w.a[1])} x2={px(w.b[0])} y2={pz(w.b[1])} stroke={w.kind === 'glass' || w.kind === 'frost' ? '#6cf' : '#ccc'} />)}
      {layout.workstations.map((c) => <rect key={c.id} x={px(c.x0)} y={pz(c.z0)} width={c.w * S} height={c.d * S} fill="none" stroke="#fa0" />)}
      <circle cx={px(p.x)} cy={pz(p.z)} r={4} fill="#e0001b" />
      <line x1={px(p.x)} y1={pz(p.z)} x2={px(p.x - Math.sin(p.yaw) * 2)} y2={pz(p.z - Math.cos(p.yaw) * 2)} stroke="#e0001b" />
    </svg>
  )
}

export function Hud({ onVR }: { onVR: () => void }) {
  const { selected, select, sim, setSim, reset, home, joints, player, teleportTo, locked } = useStore()
  const ws = layout.workstations.find((w) => w.id === selected)
  const room = layout.rooms.find((r) => player.x >= r.x0 && player.x <= r.x1 && player.z >= r.z0 && player.z <= r.z1)
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 10, left: 10, ...box, pointerEvents: 'auto' }}>
        <b style={{ color: '#ff3b3b' }}>ABB Robotics Digital Twin</b><br />
        Location: {room?.name ?? 'Outside'}<br />
        {!locked && <i>Click the scene to look around · WASD move · Shift run · E select nearest cell · Esc close</i>}<br />
        <button style={btn} onClick={onVR}>Enter VR</button>
        {layout.workstations.map((w) => <button key={w.id} style={{ ...btn, background: '#444' }} onClick={() => { teleportTo(w.east ? w.x1 + 1.5 : w.x0 - 1.5, w.cz); select(w.id) }}>{w.short}</button>)}
        <button style={{ ...btn, background: '#444' }} onClick={() => teleportTo(layout.start.x, layout.start.z)}>Entrance</button>
        <div style={{ marginTop: 4, color: '#aaa' }}>RobotStudio: <b style={{ color: '#f90' }}>not connected</b> (browser simulation only)</div>
      </div>
      <div style={{ position: 'absolute', bottom: 10, left: 10, pointerEvents: 'auto' }}><MiniMap /></div>
      <div style={{ position: 'absolute', top: '50%', left: '50%', width: 6, height: 6, marginLeft: -3, marginTop: -3, borderRadius: 3, background: '#fff8' }} />
      {ws && (
        <div style={{ position: 'absolute', top: 10, right: 10, width: 300, ...box, pointerEvents: 'auto' }}>
          <b>{ws.name}</b> <span style={{ color: '#fa0' }}>(layout from your vr-lab; robot model TBC)</span><br />
          Robot: {ws.robot}<br />Tool: {ws.tool}<br />Purpose: {ws.purpose}<br />
          Controller: <b style={{ color: '#f90' }}>not connected</b><br />
          Simulation: <b>{sim}</b> <span style={{ background: '#fa0', color: '#000', padding: '0 4px', borderRadius: 3 }}>FRONTEND DEMO – not RobotStudio</span>
          <div style={{ margin: '6px 0' }}>
            <button style={btn} onClick={() => setSim('running')}>{sim === 'paused' ? 'RESUME' : 'START'}</button>
            <button style={btn} disabled={sim !== 'running'} onClick={() => setSim('paused')}>PAUSE</button>
            <button style={btn} onClick={() => setSim('idle')}>STOP</button>
            <button style={btn} onClick={reset}>RESET</button>
            <button style={btn} onClick={home}>HOME</button>
          </div>
          Joints (°): {joints.map((j) => j.toFixed(0)).join(' / ')}
          <div style={{ marginTop: 6, color: '#aaa' }}>E-stop visualisation only; no physical robot commands are sent from this panel.</div>
          <button style={{ ...btn, background: '#444' }} onClick={() => select(null)}>Close</button>
        </div>
      )}
    </div>
  )
}
