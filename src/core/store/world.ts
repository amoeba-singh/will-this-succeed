// Slice owner: Workstream A. Others may READ, never write except through these actions.
import type { StateCreator } from 'zustand';
import type { FloorId, SceneId } from '@/contracts';
import type { EventKind } from '../worldEvents';

export interface WorldSlice {
  scene: SceneId;
  floor: FloorId | null;
  /** Coarse world clock, hours 0 to 24 (synced about 4x/second). Precise value: getWorldHours(). */
  timeOfDay: number;
  /** Mirrors the clock's speed multiplier for the debug panel. */
  clockSpeed: number;
  clockPaused: boolean;
  raining: boolean;
  /** Name of the anchor the player/camera should start at in the active scene. */
  spawnAnchor: string;
  /** True while the fade-out / swap / fade-in sequence runs. Controls should ignore input. */
  transitioning: boolean;
  /** True while the screen is faded to black. */
  fadeBlack: boolean;
  setScene: (scene: SceneId) => void;
  commitScene: (scene: SceneId, spawnAnchor: string) => void;
  /** Switch the active tower floor without changing scene (used by the lift). */
  commitFloor: (floor: FloorId, spawnAnchor: string) => void;
  setTransitioning: (transitioning: boolean) => void;
  setFadeBlack: (black: boolean) => void;
  setFloor: (floor: FloorId | null) => void;
  setTimeOfDay: (hours: number) => void;
  setClockSpeed: (speed: number) => void;
  setClockPaused: (paused: boolean) => void;
  setRaining: (raining: boolean) => void;
  /** The world event on right now (festival or monsoon), if any. Set by the events host. */
  activeEvent: EventKind | null;
  setActiveEvent: (event: EventKind | null) => void;
}

export const createWorldSlice: StateCreator<WorldSlice> = (set) => ({
  scene: 'landing',
  floor: null,
  timeOfDay: 18.5,
  clockSpeed: 1,
  clockPaused: false,
  raining: false,
  activeEvent: null,
  spawnAnchor: 'spawn',
  transitioning: false,
  fadeBlack: false,
  setScene: (scene) => set({ scene }),
  commitScene: (scene, spawnAnchor) => set({ scene, spawnAnchor }),
  commitFloor: (floor, spawnAnchor) => set({ floor, spawnAnchor }),
  setTransitioning: (transitioning) => set({ transitioning }),
  setFadeBlack: (fadeBlack) => set({ fadeBlack }),
  setFloor: (floor) => set({ floor }),
  setTimeOfDay: (hours) => set({ timeOfDay: ((hours % 24) + 24) % 24 }),
  setClockSpeed: (clockSpeed) => set({ clockSpeed }),
  setClockPaused: (clockPaused) => set({ clockPaused }),
  setRaining: (raining) => set({ raining }),
  setActiveEvent: (activeEvent) => set({ activeEvent }),
});
