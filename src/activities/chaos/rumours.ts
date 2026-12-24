import { rng, shuffled } from '../charts/toolkit';

/** Rumour Mill (C-13): real headline or rumour? Headline text lives in copy; this file is ids only. */
export interface RumourEntry {
  id: string;
  real: boolean;
}

export const ROUNDS = 8;
export const POINTS = 100;

export function pickRumours(
  entries: readonly RumourEntry[],
  seed: number,
  n = ROUNDS,
): RumourEntry[] {
  return shuffled(entries, rng(seed)).slice(0, Math.min(n, entries.length));
}

export const isCorrect = (entry: RumourEntry, saidReal: boolean): boolean =>
  entry.real === saidReal;

export const maxScore = (n = ROUNDS): number => n * POINTS;
