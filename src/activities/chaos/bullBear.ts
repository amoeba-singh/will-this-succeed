import { rng } from '../charts/toolkit';

/** Bull vs Bear (C-13): a tug of war over a 0-100 meter. 50 is even, above is bull territory. */
export interface Tug {
  meter: number;
  tick: number;
}

export const TICKS = 120; // 12 seconds at 100ms
export const TICK_MS = 100;
export const PRESS_PUSH = 2.4;
export const MAX_AI_PUSH = 3.2;

export const startTug = (): Tug => ({ meter: 50, tick: 0 });

const clamp = (n: number): number => Math.max(0, Math.min(100, n));

/**
 * One tick. `presses` is how many times the player pressed in this tick, `side` is which team
 * they are on. The other side pushes a random amount, a little stronger as the clock runs down.
 */
export function stepTug(tug: Tug, presses: number, side: 'bull' | 'bear', r: () => number): Tug {
  const dir = side === 'bull' ? 1 : -1;
  const fury = 0.55 + 0.45 * (tug.tick / TICKS);
  const ai = r() * MAX_AI_PUSH * fury;
  const meter = clamp(tug.meter + dir * (presses * PRESS_PUSH - ai));
  return { meter, tick: tug.tick + 1 };
}

export const finished = (tug: Tug): boolean => tug.tick >= TICKS;

/** How well the player did, 0-100, regardless of side. */
export function playerScore(tug: Tug, side: 'bull' | 'bear'): number {
  return Math.round(side === 'bull' ? tug.meter : 100 - tug.meter);
}

export const won = (tug: Tug, side: 'bull' | 'bear'): boolean => playerScore(tug, side) > 50;

export type Tier = 'crushed' | 'close' | 'won' | 'dominated';
export function tierFor(score: number): Tier {
  if (score >= 85) return 'dominated';
  if (score > 50) return 'won';
  if (score >= 35) return 'close';
  return 'crushed';
}

export function simulate(seed: number, side: 'bull' | 'bear', pressesPerTick: number): Tug {
  const r = rng(seed);
  let tug = startTug();
  while (!finished(tug)) tug = stepTug(tug, pressesPerTick, side, r);
  return tug;
}
