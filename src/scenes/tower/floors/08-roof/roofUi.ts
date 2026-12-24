import { useSyncExternalStore } from 'react';
import { useGameStore } from '@/core/store';

/**
 * UI state shared between the 3D roof (interactables open panels) and the DOM overlay (draws them).
 * Plain module state read through a hook, like the lift panel. Opening a panel freezes movement.
 */
export type RoofPanel =
  'none' | 'card' | 'constellation' | 'awards' | 'capsule' | 'search' | 'finale';

interface RoofState {
  panel: RoofPanel;
  memberId?: string;
  /** Panel to return to when a card opened from the constellation or search is closed. */
  from?: RoofPanel;
  /** Bumped each time the finale starts, so it can be replayed. */
  finaleRun: number;
}

let state: RoofState = { panel: 'none', finaleRun: 0 };
const listeners = new Set<() => void>();

function set(next: RoofState): void {
  state = next;
  listeners.forEach((l) => l());
}

const freeze = (on: boolean): void => useGameStore.getState().setControlsEnabled(!on);

export function openPanel(panel: Exclude<RoofPanel, 'none' | 'card'>): void {
  set({
    ...state,
    panel,
    memberId: undefined,
    from: undefined,
    finaleRun: state.finaleRun + (panel === 'finale' ? 1 : 0),
  });
  freeze(true);
}

export function openCard(memberId: string, from?: RoofPanel): void {
  set({ ...state, panel: 'card', memberId, from });
  freeze(true);
}

/** Close the current panel, going back to the one that opened it when there is one. */
export function closePanel(): void {
  if (state.panel === 'card' && state.from && state.from !== 'none') {
    set({ ...state, panel: state.from, memberId: undefined, from: undefined });
    return;
  }
  set({ ...state, panel: 'none', memberId: undefined, from: undefined });
  freeze(false);
}

export function closeAll(): void {
  set({ ...state, panel: 'none', memberId: undefined, from: undefined });
  freeze(false);
}

export function getRoofState(): RoofState {
  return state;
}

export function useRoofUi(): RoofState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getRoofState,
    getRoofState,
  );
}
