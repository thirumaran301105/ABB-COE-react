/** Frontend-only demonstration trajectory (joint space, degrees). NOT derived from RAPID yet and NOT RobotStudio output. */
export const HOME = [0, 0, 0, 0, 0, 0]
export const WAYPOINTS: number[][] = [
  HOME, [40, -25, 30, 0, 45, 0], [40, 20, 35, 90, 60, 90], [-40, 20, 35, 90, 60, -90], [-40, -25, 30, 0, 45, 0], HOME,
]
export const SEG_SECONDS = 2
const ease = (t: number) => t * t * (3 - 2 * t)
export function jointsAt(t: number): number[] {
  const n = WAYPOINTS.length - 1, k = Math.min(Math.floor(t / SEG_SECONDS), n - 1)
  const u = ease(Math.min((t - k * SEG_SECONDS) / SEG_SECONDS, 1))
  return WAYPOINTS[k].map((a, i) => a + (WAYPOINTS[k + 1][i] - a) * u)
}
export const DURATION = (WAYPOINTS.length - 1) * SEG_SECONDS
