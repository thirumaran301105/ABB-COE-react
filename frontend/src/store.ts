import { create } from 'zustand'
export type SimState = 'idle' | 'running' | 'paused'
interface S {
  selected: string | null; select: (id: string | null) => void
  sim: SimState; setSim: (s: SimState) => void
  resetTick: number; reset: () => void
  homeTick: number; home: () => void
  joints: number[]; setJoints: (j: number[]) => void
  player: { x: number; z: number; yaw: number }; setPlayer: (p: { x: number; z: number; yaw: number }) => void
  teleport: { x: number; z: number; n: number } | null; teleportTo: (x: number, z: number) => void
  dark: boolean; toggleDark: () => void
  locked: boolean; setLocked: (b: boolean) => void
}
export const useStore = create<S>((set) => ({
  selected: null, select: (id) => set({ selected: id }),
  sim: 'idle', setSim: (sim) => set({ sim }),
  resetTick: 0, reset: () => set((s) => ({ resetTick: s.resetTick + 1, sim: 'idle' })),
  homeTick: 0, home: () => set((s) => ({ homeTick: s.homeTick + 1, sim: 'idle' })),
  joints: [0, 0, 0, 0, 0, 0], setJoints: (joints) => set({ joints }),
  player: { x: -9.446, z: 18.586, yaw: 0 }, setPlayer: (player) => set({ player }),
  teleport: null, teleportTo: (x, z) => set((s) => ({ teleport: { x, z, n: (s.teleport?.n ?? 0) + 1 } })),
  dark: true, toggleDark: () => set((s) => ({ dark: !s.dark })),
  locked: false, setLocked: (locked) => set({ locked }),
}))
