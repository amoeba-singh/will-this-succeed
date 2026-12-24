/**
 * Ride timing maths (B-08). Pure. A ride lasts `duration` seconds and is split into equal-time
 * hops between stops; the train slows near each stop so the scenery visibly "halts".
 */
export interface RideStatus {
  /** 0 to 1 overall. */
  progress: number;
  /** Index of the stop the train is at or last passed (0 = boarding stop). */
  stopIndex: number;
  /** Index of the next stop (clamped to the last stop). */
  nextIndex: number;
  /** True during the brief halt at a stop. */
  halted: boolean;
  /** 0 to 1, how fast the scenery should move right now. */
  speed: number;
  done: boolean;
}

/** Fraction of each hop spent decelerating, halted and accelerating. */
const HALT_ZONE = 0.22;

export function rideStatus(elapsed: number, duration: number, stopCount: number): RideStatus {
  const safeDuration = Math.max(1, duration);
  const progress = Math.min(1, Math.max(0, elapsed / safeDuration));
  const hops = Math.max(1, stopCount - 1);
  const pos = progress * hops; // 0..hops
  const stopIndex = Math.min(stopCount - 1, Math.floor(pos));
  const frac = pos - Math.floor(pos);
  const nextIndex = Math.min(stopCount - 1, stopIndex + 1);
  const done = progress >= 1;

  // Distance to the nearest stop, as a fraction of a hop (0 at a stop, 0.5 mid-hop).
  const toStop = Math.min(frac, 1 - frac);
  const speed = done ? 0 : Math.min(1, 0.12 + (toStop / HALT_ZONE) * 0.88);
  const halted = !done && toStop < HALT_ZONE * 0.4;
  return { progress, stopIndex, nextIndex: done ? stopCount - 1 : nextIndex, halted, speed, done };
}
