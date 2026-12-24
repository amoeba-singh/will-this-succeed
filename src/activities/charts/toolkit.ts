/**
 * Chart toolkit (C-05). Pure, seeded, simulated data only: nothing here is a real price.
 * Candle series, trend reading and the five candlestick patterns used by Chart Academy.
 */
export interface Candle {
  o: number;
  h: number;
  l: number;
  c: number;
}

export type TrendKind = 'up' | 'down' | 'sideways';
export type PatternKind =
  'hammer' | 'shooting-star' | 'doji' | 'bullish-engulfing' | 'bearish-engulfing';

export const PATTERNS: readonly PatternKind[] = [
  'hammer',
  'shooting-star',
  'doji',
  'bullish-engulfing',
  'bearish-engulfing',
];

/** Direction the textbook says a pattern leans. Doji is a "wait and see", so it has none. */
export const PATTERN_LEAN: Record<PatternKind, 'up' | 'down' | undefined> = {
  hammer: 'up',
  'bullish-engulfing': 'up',
  'shooting-star': 'down',
  'bearish-engulfing': 'down',
  doji: undefined,
};

/** Trend that usually comes before each pattern. */
const PATTERN_CONTEXT: Record<PatternKind, TrendKind> = {
  hammer: 'down',
  'bullish-engulfing': 'down',
  'shooting-star': 'up',
  'bearish-engulfing': 'up',
  doji: 'sideways',
};

/** Small deterministic PRNG (mulberry32). Same seed, same numbers. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(r: () => number): number {
  const u = Math.max(r(), 1e-9);
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Rebuild a candle so that high and low always contain the body, after rounding. */
export function normalise(c: Candle): Candle {
  const o = round2(c.o);
  const cl = round2(c.c);
  return {
    o,
    c: cl,
    h: round2(Math.max(c.h, o, cl)),
    l: round2(Math.min(c.l, o, cl)),
  };
}

export interface SeriesOptions {
  start?: number;
  /** Average move per candle as a fraction (0.01 = 1%). */
  drift?: number;
  /** Random move per candle as a fraction. */
  vol?: number;
}

export function generateSeries(seed: number, n: number, opts: SeriesOptions = {}): Candle[] {
  const { start = 100, drift = 0, vol = 0.008 } = opts;
  const r = rng(seed);
  const out: Candle[] = [];
  let prev = start;
  for (let i = 0; i < n; i++) {
    const o = prev;
    const c = o * (1 + drift + vol * gaussian(r));
    const h = Math.max(o, c) * (1 + Math.abs(vol * gaussian(r)) * 0.5);
    const l = Math.min(o, c) * (1 - Math.abs(vol * gaussian(r)) * 0.5);
    const candle = normalise({ o, h, l, c });
    out.push(candle);
    prev = candle.c;
  }
  return out;
}

/** Total move of the closes along a fitted line, as a fraction of the average close. */
export function trendStrength(candles: readonly Candle[]): number {
  const n = candles.length;
  if (n < 2) return 0;
  const ys = candles.map((c) => c.c);
  const mean = ys.reduce((a, b) => a + b, 0) / n;
  const xMean = (n - 1) / 2;
  let num = 0;
  let den = 0;
  ys.forEach((y, x) => {
    num += (x - xMean) * (y - mean);
    den += (x - xMean) ** 2;
  });
  const slope = den === 0 ? 0 : num / den;
  return (slope * (n - 1)) / mean;
}

export const TREND_THRESHOLD = 0.05;

export function trendOf(candles: readonly Candle[]): TrendKind {
  const s = trendStrength(candles);
  if (s > TREND_THRESHOLD) return 'up';
  if (s < -TREND_THRESHOLD) return 'down';
  return 'sideways';
}

/** Simple moving average of the closes. Entries before the window is full are undefined. */
export function sma(candles: readonly Candle[], window: number): (number | undefined)[] {
  return candles.map((_, i) => {
    if (i + 1 < window) return undefined;
    let sum = 0;
    for (let k = i - window + 1; k <= i; k++) sum += candles[k]!.c;
    return round2(sum / window);
  });
}

/** A series whose fitted trend reads as `kind`. Tries nearby seeds, so it is deterministic. */
export function seriesForTrend(kind: TrendKind, seed: number, n = 14, start = 100): Candle[] {
  const drift = kind === 'up' ? 0.011 : kind === 'down' ? -0.011 : 0;
  const vol = kind === 'sideways' ? 0.006 : 0.007;
  for (let i = 0; i < 200; i++) {
    const series = generateSeries(seed + i * 7919, n, { start, drift, vol });
    if (trendOf(series) === kind) return series;
  }
  // Practically unreachable; a straight line always classifies.
  return Array.from({ length: n }, (_, i) => {
    const p = start * (1 + (kind === 'up' ? 0.01 : kind === 'down' ? -0.01 : 0) * i);
    return normalise({ o: p, c: p, h: p, l: p });
  });
}

/** Continue a series for `n` candles with a given drift, starting at the last close. */
export function continueSeries(
  last: Candle,
  n: number,
  seed: number,
  drift: number,
  vol = 0.006,
): Candle[] {
  return generateSeries(seed, n, { start: last.c, drift, vol });
}

/** The candles that make up a pattern, drawn from the last close `base` with unit `u`. */
export function patternCandles(kind: PatternKind, base: number): Candle[] {
  const u = base * 0.01;
  switch (kind) {
    case 'hammer':
      return [normalise({ o: base, c: base + 0.4 * u, h: base + 0.5 * u, l: base - 2.4 * u })];
    case 'shooting-star':
      return [normalise({ o: base, c: base - 0.4 * u, h: base + 2.4 * u, l: base - 0.5 * u })];
    case 'doji':
      return [normalise({ o: base, c: base + 0.05 * u, h: base + 1.3 * u, l: base - 1.3 * u })];
    case 'bullish-engulfing':
      return [
        normalise({ o: base, c: base - u, h: base + 0.2 * u, l: base - 1.2 * u }),
        normalise({ o: base - 1.2 * u, c: base + 1.4 * u, h: base + 1.6 * u, l: base - 1.4 * u }),
      ];
    case 'bearish-engulfing':
      return [
        normalise({ o: base, c: base + u, h: base + 1.2 * u, l: base - 0.2 * u }),
        normalise({ o: base + 1.2 * u, c: base - 0.4 * u, h: base + 1.4 * u, l: base - 0.6 * u }),
      ];
  }
}

const body = (c: Candle): number => Math.abs(c.c - c.o);
const range = (c: Candle): number => c.h - c.l;
const upperWick = (c: Candle): number => c.h - Math.max(c.o, c.c);
const lowerWick = (c: Candle): number => Math.min(c.o, c.c) - c.l;

/** Name the pattern formed by the last one or two candles, if any. */
export function detectPattern(candles: readonly Candle[]): PatternKind | undefined {
  const last = candles[candles.length - 1];
  if (!last) return undefined;
  const prev = candles[candles.length - 2];
  if (prev && body(last) >= 0.5 * range(last)) {
    const prevRed = prev.c < prev.o;
    const prevGreen = prev.c > prev.o;
    const lastGreen = last.c > last.o;
    const lastRed = last.c < last.o;
    if (prevRed && lastGreen && last.o <= prev.c && last.c >= prev.o && body(last) > body(prev)) {
      return 'bullish-engulfing';
    }
    if (prevGreen && lastRed && last.o >= prev.c && last.c <= prev.o && body(last) > body(prev)) {
      return 'bearish-engulfing';
    }
  }
  const r = range(last);
  if (r <= 0) return undefined;
  if (body(last) <= 0.1 * r) return 'doji';
  if (lowerWick(last) >= 2 * body(last) && upperWick(last) <= body(last)) return 'hammer';
  if (upperWick(last) >= 2 * body(last) && lowerWick(last) <= body(last)) return 'shooting-star';
  return undefined;
}

/** A trend run into a pattern: the context candles, then the pattern candles. */
export function seriesWithPattern(kind: PatternKind, seed: number, n = 12): Candle[] {
  const context = seriesForTrend(PATTERN_CONTEXT[kind], seed, n);
  const base = context[context.length - 1]!.c;
  return [...context, ...patternCandles(kind, base)];
}

/** Seeded Fisher-Yates shuffle. Does not touch the input. */
export function shuffled<T>(items: readonly T[], r: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
