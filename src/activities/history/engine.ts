import data from '@/data/history.json';

/** History Gallery (C-07): era list, answers and progress. Text lives in copy/history.json. */
export interface EraData {
  id: string;
  answer: number;
  spark: number[];
}

export const ERAS: readonly EraData[] = data;
export const EVENTS_PER_ERA = 4;

export const isRightAnswer = (era: EraData, choice: number): boolean => era.answer === choice;

/** Normalise a series to 0..1 for drawing. */
export function normalise(values: readonly number[]): number[] {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  return values.map((v) => (v - lo) / span);
}

export const allDone = (done: ReadonlySet<string>): boolean => ERAS.every((e) => done.has(e.id));
