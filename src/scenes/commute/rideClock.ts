import { useSyncExternalStore } from 'react';
import { rideStatus, type RideStatus } from './ride';

/**
 * The running ride (B-08). Precise elapsed time lives in a plain object so the 3D scene can read
 * it every frame; React components subscribe to a coarse snapshot (changes at most ~100 times).
 */
const MAX_TICK = 0.25;

const clock = { elapsed: 0, duration: 60, stopCount: 2, running: false };
let snapshot: RideStatus = rideStatus(0, 60, 2);
const listeners = new Set<() => void>();

function publish(force = false): void {
  const next = rideStatus(clock.elapsed, clock.duration, clock.stopCount);
  const changed =
    force ||
    next.stopIndex !== snapshot.stopIndex ||
    next.halted !== snapshot.halted ||
    next.done !== snapshot.done ||
    Math.abs(next.progress - snapshot.progress) >= 0.01;
  if (!changed) return;
  snapshot = next;
  listeners.forEach((l) => l());
}

export function startRide(duration: number, stopCount: number): void {
  clock.elapsed = 0;
  clock.duration = duration;
  clock.stopCount = Math.max(1, stopCount);
  clock.running = true;
  publish(true);
}

export function stopRide(): void {
  clock.running = false;
}

/** Call once per frame while the ride scene is mounted. Returns the live (uncoarsened) status. */
export function advanceRide(deltaSeconds: number): RideStatus {
  if (clock.running) {
    clock.elapsed += Math.min(MAX_TICK, Math.max(0, deltaSeconds));
    if (clock.elapsed >= clock.duration) {
      clock.elapsed = clock.duration;
      clock.running = false;
    }
    publish();
  }
  return rideStatus(clock.elapsed, clock.duration, clock.stopCount);
}

export function getRideStatus(): RideStatus {
  return snapshot;
}

export function getRideElapsed(): number {
  return clock.elapsed;
}

export function useRideStatus(): RideStatus {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getRideStatus,
    getRideStatus,
  );
}
