/**
 * Floor manager (A-10). Moves between tower floors with a fade and a short "lift ride" beat.
 * The sequencing is pure and injectable so it is unit tested without timers or React.
 */
import type { FloorId } from '@/contracts';
import { emit } from '@/core/events';
import { FLOOR_ORDER, isFloorId } from '@/core/floors';
import { goToScene } from '@/core/sceneManager';
import { useGameStore } from '@/core/store';
import { flags } from '@/config/flags';
import { getFloor } from '@/core/registry';
import { setRide } from './liftUi';

export interface FloorDeps {
  current: () => FloorId | null;
  isAvailable: (floor: FloorId) => boolean;
  commit: (floor: FloorId, spawn: string) => void;
  setFade: (black: boolean) => void;
  setTransitioning: (on: boolean) => void;
  isTransitioning: () => boolean;
  announce: (floor: FloorId) => void;
  showRide: (floor: FloorId | null) => void;
  sleep: (ms: number) => Promise<void>;
}

export interface FloorTimings {
  fadeMs: number;
  rideMs: number;
  holdMs: number;
}

export const FLOOR_TIMINGS: FloorTimings = { fadeMs: 320, rideMs: 1500, holdMs: 150 };
export const FLOOR_TIMINGS_INSTANT: FloorTimings = { fadeMs: 0, rideMs: 0, holdMs: 0 };

export interface GoToFloorOptions {
  spawn?: string;
  /** Show the lift-ride caption (default true). Use false for stairs or doors. */
  ride?: boolean;
}

export function createFloorTransitioner(deps: FloorDeps, timings: () => FloorTimings) {
  let busy = false;
  return {
    isBusy: () => busy,
    async goTo(floor: FloorId, options: GoToFloorOptions = {}): Promise<boolean> {
      if (!isFloorId(floor) || !deps.isAvailable(floor)) return false;
      if (busy || deps.isTransitioning()) return false;
      if (floor === deps.current()) return false;
      busy = true;
      deps.setTransitioning(true);
      const t = timings();
      const ride = options.ride !== false;
      try {
        deps.setFade(true);
        await deps.sleep(t.fadeMs);
        if (ride) {
          deps.showRide(floor);
          await deps.sleep(t.rideMs);
        }
        deps.commit(floor, options.spawn ?? (ride ? 'from-lift' : 'spawn'));
        deps.announce(floor);
        await deps.sleep(t.holdMs);
        deps.showRide(null);
        deps.setFade(false);
        await deps.sleep(t.fadeMs);
        return true;
      } catch (error) {
        console.error('[floorManager] transition failed', error);
        return false;
      } finally {
        deps.showRide(null);
        deps.setFade(false);
        deps.setTransitioning(false);
        busy = false;
      }
    },
  };
}

const reduced = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A floor can be visited when its module exists and its flag is on. */
export function isFloorAvailable(floor: FloorId): boolean {
  return flags.floors[floor] && getFloor(floor) !== undefined;
}

const transitioner = createFloorTransitioner(
  {
    current: () => useGameStore.getState().floor,
    isAvailable: isFloorAvailable,
    commit: (floor, spawn) => useGameStore.getState().commitFloor(floor, spawn),
    setFade: (b) => useGameStore.getState().setFadeBlack(b),
    setTransitioning: (on) => useGameStore.getState().setTransitioning(on),
    isTransitioning: () => useGameStore.getState().transitioning,
    announce: (floor) => emit({ type: 'floor.entered', floor }),
    showRide: (floor) => setRide(floor),
    sleep: (ms) => (ms <= 0 ? Promise.resolve() : new Promise((r) => setTimeout(r, ms))),
  },
  () => (reduced() ? FLOOR_TIMINGS_INSTANT : FLOOR_TIMINGS),
);

/** Ride to another floor (from inside the tower). Overlapping requests are ignored. */
export function goToFloor(floor: FloorId, options?: GoToFloorOptions): Promise<boolean> {
  return transitioner.goTo(floor, options);
}

/** Walk in from the street. Opens the lobby (or the given floor) at the street-door anchor. */
export function enterTower(floor: FloorId = 'G'): Promise<boolean> {
  useGameStore.getState().setFloor(floor);
  return goToScene('tower', { spawn: 'from-district' });
}

export { FLOOR_ORDER };
