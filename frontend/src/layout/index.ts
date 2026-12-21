import raw from './layout.json'
export type Wall = [number, number, number, number, string?]
export interface Seg { a: [number, number]; b: [number, number]; kind: string }
export interface Room { name: string; x0: number; z0: number; x1: number; z1: number }
export interface Cell { id: string; name: string; short: string; cx: number; cz: number; w: number; d: number; x0: number; z0: number; x1: number; z1: number; robot: string; tool: string; purpose: string; seen: boolean; east: boolean }
export const layout = raw as unknown as {
  wallHeight: number; start: { x: number; z: number; yaw: number }
  floors: [number, number, number, number, string][]; paths: number[][]
  walls: Seg[]; doors: { x: number; z: number; w: number; across: boolean; type: string }[]
  workstations: Cell[]; fences: { id: string; x0: number; z0: number; x1: number; z1: number }[]
  edgeFences: Seg[]; roomLabels: { name: string; x: number; z: number }[]; rooms: Room[]
  boxes: [number, number, number, number, number, number, string, number][]
  ceilings: { x0: number; z0: number; x1: number; z1: number; color: string }[]
}
/** Collision segments: every wall, glass wall, mesh edge fence, and the divider fences between neighbouring cells. */
export function allWalls(): Wall[] {
  const s: Wall[] = [...layout.walls, ...layout.edgeFences].map((w) => [w.a[0], w.a[1], w.b[0], w.b[1], w.kind])
  for (const f of layout.fences) s.push([f.x0, (f.z0 + f.z1) / 2, f.x1, (f.z0 + f.z1) / 2, 'mesh'])
  return s
}
export const bounds = (() => {
  const xs = layout.walls.flatMap((w) => [w.a[0], w.b[0]]), zs = layout.walls.flatMap((w) => [w.a[1], w.b[1]])
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
})()
