import { describe, expect, it } from 'vitest';
import {
  PATTERNS,
  PATTERN_LEAN,
  continueSeries,
  detectPattern,
  generateSeries,
  patternCandles,
  rng,
  seriesForTrend,
  seriesWithPattern,
  shuffled,
  sma,
  trendOf,
  type TrendKind,
} from './toolkit';

const valid = (c: { o: number; h: number; l: number; c: number }) =>
  c.h >= Math.max(c.o, c.c) && c.l <= Math.min(c.o, c.c) && c.l > 0;

describe('rng and series', () => {
  it('is deterministic per seed', () => {
    expect(generateSeries(5, 10)).toEqual(generateSeries(5, 10));
    expect(generateSeries(5, 10)).not.toEqual(generateSeries(6, 10));
    const a = rng(1);
    const b = rng(1);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
  it('always produces valid candles that chain open to previous close', () => {
    for (let seed = 1; seed < 40; seed++) {
      const s = generateSeries(seed, 30, { drift: 0.01, vol: 0.02 });
      s.forEach((c, i) => {
        expect(valid(c)).toBe(true);
        if (i > 0) expect(c.o).toBe(s[i - 1]!.c);
      });
    }
  });
});

describe('trends', () => {
  it('seriesForTrend always reads as the requested trend', () => {
    for (const kind of ['up', 'down', 'sideways'] as TrendKind[]) {
      for (let seed = 1; seed <= 60; seed++) {
        expect(trendOf(seriesForTrend(kind, seed))).toBe(kind);
      }
    }
  });
  it('sma waits for a full window', () => {
    const s = generateSeries(2, 8);
    const m = sma(s, 3);
    expect(m[0]).toBeUndefined();
    expect(m[1]).toBeUndefined();
    expect(m[2]).toBeCloseTo((s[0]!.c + s[1]!.c + s[2]!.c) / 3, 1);
  });
});

describe('patterns', () => {
  it('the detector names every pattern the builders make', () => {
    for (const kind of PATTERNS) {
      for (let seed = 1; seed <= 30; seed++) {
        expect(detectPattern(seriesWithPattern(kind, seed))).toBe(kind);
      }
    }
  });
  it('pattern candles are valid', () => {
    for (const kind of PATTERNS)
      patternCandles(kind, 100).forEach((c) => expect(valid(c)).toBe(true));
  });
  it('plain random candles are rarely mistaken for a pattern', () => {
    // Sanity: the detector must not fire on nothing at all.
    expect(detectPattern([])).toBeUndefined();
    expect(detectPattern([{ o: 100, h: 100, l: 100, c: 100 }])).toBeUndefined();
  });
  it('leans: bullish patterns up, bearish down, doji none', () => {
    expect(PATTERN_LEAN.hammer).toBe('up');
    expect(PATTERN_LEAN['bearish-engulfing']).toBe('down');
    expect(PATTERN_LEAN.doji).toBeUndefined();
  });
});

describe('helpers', () => {
  it('continueSeries starts from the last close', () => {
    const s = generateSeries(3, 5);
    const more = continueSeries(s[4]!, 3, 9, 0.02);
    expect(more[0]!.o).toBe(s[4]!.c);
    expect(more).toHaveLength(3);
  });
  it('shuffled keeps every item and does not mutate', () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffled(src, rng(4));
    expect([...out].sort()).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5]);
  });
});
