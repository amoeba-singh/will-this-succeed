import { describe, expect, it } from 'vitest';
import {
  PER_KIND,
  POINTS,
  answer,
  buildChallenges,
  current,
  maxScore,
  next,
  rankFor,
  startSession,
} from './engine';
import { detectPattern, trendOf } from './toolkit';

describe('buildChallenges', () => {
  it('is deterministic and has three sets of four', () => {
    const a = buildChallenges(11);
    expect(a).toEqual(buildChallenges(11));
    expect(a).toHaveLength(PER_KIND * 3);
    expect(maxScore(a)).toBe(12 * POINTS);
  });
  it('every challenge has a valid answer that matches the chart', () => {
    for (let seed = 1; seed <= 25; seed++) {
      for (const c of buildChallenges(seed)) {
        expect(c.correct).toBeGreaterThanOrEqual(0);
        expect(c.correct).toBeLessThan(c.options.length);
        expect(new Set(c.options).size).toBe(c.options.length);
        if (c.kind === 'trend') {
          expect(`trend-${trendOf(c.candles)}`).toBe(c.options[c.correct]);
        }
        if (c.kind === 'pattern') {
          expect(detectPattern(c.candles)).toBe(c.options[c.correct]);
        }
        if (c.kind === 'nextmove') {
          const end = c.reveal[c.reveal.length - 1]!.c;
          const start = c.candles[c.candles.length - 1]!.c;
          expect(end > start).toBe(c.options[c.correct] === 'move-up');
        }
      }
    }
  });
});

describe('session', () => {
  it('scores right answers and tracks streaks', () => {
    let s = startSession(buildChallenges(3));
    s = answer(s, current(s)!.correct);
    expect(s.phase).toBe('feedback');
    s = next(s);
    s = answer(s, current(s)!.correct);
    s = next(s);
    s = answer(s, (current(s)!.correct + 1) % current(s)!.options.length);
    expect(s.score).toBe(2 * POINTS);
    expect(s.bestStreak).toBe(2);
    expect(s.streak).toBe(0);
  });
  it('ignores answers outside the question phase and bad indexes', () => {
    const s = startSession(buildChallenges(3));
    expect(answer(s, 99)).toBe(s);
    const f = answer(s, 0);
    expect(answer(f, 0)).toBe(f);
    expect(next(s)).toBe(s);
  });
  it('finishes after the last challenge', () => {
    let s = startSession(buildChallenges(4));
    for (let i = 0; i < s.challenges.length; i++) s = next(answer(s, 0));
    expect(s.phase).toBe('done');
  });
  it('ranks by fraction', () => {
    expect(rankFor(0)).toBe('paper');
    expect(rankFor(0.5)).toBe('swing');
    expect(rankFor(0.6)).toBe('desk');
    expect(rankFor(0.8)).toBe('quant');
    expect(rankFor(1)).toBe('guru');
  });
});
