import type { FloorId } from '@/contracts';

/**
 * Feature flags. Owner: Workstream A.
 * Unfinished floors/features can be merged to main while hidden here.
 * Flip a floor to `true` in the PR that makes it playable.
 */
export const flags: {
  floors: Record<FloorId, boolean>;
  debugPanel: boolean;
  fpsOverlay: boolean;
} = {
  floors: {
    G: true,
    cafe1: true,
    '1': true,
    '2': true,
    '3': true,
    cafe2: true,
    '4': true,
    '5': true,
    '6': true,
    '7': true,
    roof: true,
  },
  debugPanel: import.meta.env.DEV,
  fpsOverlay: import.meta.env.DEV,
};
