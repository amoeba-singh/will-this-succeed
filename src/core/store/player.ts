// Slice owner: Workstream A.
import type { StateCreator } from 'zustand';
import type { Vec3 } from '@/contracts';

export interface PlayerSlice {
  position: Vec3;
  rotationY: number;
  running: boolean;
  /** When false (dialogs, activities, cutscenes) the controller ignores movement input. */
  controlsEnabled: boolean;
  /** One-shot request for the controller to jump the player (search, photo mode). `id` makes repeats distinct. */
  teleport: { id: number; position: Vec3; rotationY: number } | null;
  requestTeleport: (position: Vec3, rotationY: number) => void;
  setPlayerTransform: (position: Vec3, rotationY: number) => void;
  setRunning: (running: boolean) => void;
  setControlsEnabled: (enabled: boolean) => void;
}

export const createPlayerSlice: StateCreator<PlayerSlice> = (set) => ({
  position: [0, 0, 0],
  rotationY: 0,
  running: false,
  controlsEnabled: false,
  teleport: null,
  requestTeleport: (position, rotationY) =>
    set((s) => ({ teleport: { id: (s.teleport?.id ?? 0) + 1, position, rotationY } })),
  setPlayerTransform: (position, rotationY) => set({ position, rotationY }),
  setRunning: (running) => set({ running }),
  setControlsEnabled: (controlsEnabled) => set({ controlsEnabled }),
});
