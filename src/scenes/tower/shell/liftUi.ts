import { useSyncExternalStore } from 'react';
import type { FloorId } from '@/contracts';
import { useGameStore } from '@/core/store';

/**
 * UI state shared between the 3D scene (which opens the lift) and the DOM overlay (which shows
 * the panel and the ride caption). Plain module state; React reads it through the hooks below.
 */
interface LiftState {
  open: boolean;
  ride: FloorId | null;
}

let state: LiftState = { open: false, ride: null };
const listeners = new Set<() => void>();

function set(next: Partial<LiftState>): void {
  const merged = { ...state, ...next };
  if (merged.open === state.open && merged.ride === state.ride) return;
  state = merged;
  listeners.forEach((l) => l());
}

export function openLift(): void {
  set({ open: true });
  useGameStore.getState().setControlsEnabled(false);
}

export function closeLift(): void {
  set({ open: false });
  useGameStore.getState().setControlsEnabled(true);
}

export function setRide(floor: FloorId | null): void {
  set({ ride: floor, open: false });
}

export function getLiftState(): LiftState {
  return state;
}

export function useLiftState(): LiftState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getLiftState,
    getLiftState,
  );
}
