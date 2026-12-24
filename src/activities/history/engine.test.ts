import { describe, expect, it } from 'vitest';
import copy from '@/data/copy/history.json';
import { ERAS, EVENTS_PER_ERA, allDone, isRightAnswer, normalise } from './engine';

describe('history data', () => {
  it('every era has full copy: events, lesson, question and matching options', () => {
    const eras = copy.eras as Record<
      string,
      { events: unknown[]; options: string[]; lesson: string; question: string }
    >;
    for (const era of ERAS) {
      const c = eras[era.id];
      expect(c, era.id).toBeDefined();
      expect(c!.events).toHaveLength(EVENTS_PER_ERA);
      expect(c!.lesson.length).toBeGreaterThan(10);
      expect(c!.question.length).toBeGreaterThan(10);
      expect(era.answer).toBeGreaterThanOrEqual(0);
      expect(era.answer).toBeLessThan(c!.options.length);
    }
  });
  it('has three unique eras with drawable sparklines', () => {
    expect(new Set(ERAS.map((e) => e.id)).size).toBe(3);
    for (const e of ERAS) expect(e.spark.length).toBeGreaterThan(5);
  });
  it('judges answers and finishes when all eras are done', () => {
    expect(isRightAnswer(ERAS[0]!, ERAS[0]!.answer)).toBe(true);
    expect(isRightAnswer(ERAS[0]!, 2)).toBe(false);
    expect(allDone(new Set(ERAS.map((e) => e.id)))).toBe(true);
    expect(allDone(new Set([ERAS[0]!.id]))).toBe(false);
  });
  it('normalises to 0..1', () => {
    const n = normalise([5, 10, 7.5]);
    expect(Math.min(...n)).toBe(0);
    expect(Math.max(...n)).toBe(1);
    expect(normalise([3, 3])).toEqual([0, 0]);
  });
});
