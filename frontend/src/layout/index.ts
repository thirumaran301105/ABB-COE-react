import raw from './layout.json'
import labelsRaw from './labels.json'
export interface Room { name: string; x0: number; z0: number; x1: number; z1: number }
export interface Cell { id: string; name: string; short: string; cx: number; cz: number; w: number; d: number; x0: number; z0: number; x1: number; z1: number; robot: string; tool: string; purpose: string; seen: boolean; east: boolean }
export const layout = raw as unknown as {
  wallHeight: number; start: { x: number; z: number; yaw: number }
  /** collision boxes [x0, z0, x1, z1] (walls, glass, fences) exported from the vr-lab scene */
  coll: [number, number, number, number][]
  doors: { x: number; z: number; w: number }[]
  workstations: Cell[]; rooms: Room[]
}
export const labels = labelsRaw as { p: [number, number, number]; s: [number, number]; png: string }[]
export const bounds = (() => {
  const xs = layout.coll.flatMap((b) => [b[0], b[2]]), zs = layout.coll.flatMap((b) => [b[1], b[3]])
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
})()
