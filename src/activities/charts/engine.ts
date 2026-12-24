import {
  PATTERNS,
  PATTERN_LEAN,
  continueSeries,
  rng,
  seriesForTrend,
  seriesWithPattern,
  shuffled,
  type Candle,
  type PatternKind,
} from './toolkit';

/** Chart Academy rules (C-06): pure and seeded, so every run is different but testable. */
export type ChallengeKind = 'trend' | 'pattern' | 'nextmove';

export interface Challenge {
  id: string;
  kind: ChallengeKind;
  /** What the player sees. */
  candles: Candle[];
  /** Candles shown only after answering (next-move challenges). */
  reveal: Candle[];
  /** Option ids; copy lives at charts.options.<id>. */
  options: string[];
  correct: number;
  /** Copy key under charts.explain.<topic>. */
  topic: string;
}

export const POINTS = 100;
export const PER_KIND = 4;
export const KINDS: readonly ChallengeKind[] = ['trend', 'pattern', 'nextmove'];

const TRENDS = ['up', 'down', 'sideways'] as const;
const LEANING = PATTERNS.filter((p) => PATTERN_LEAN[p] !== undefined);

function trendChallenges(seed: number, r: () => number): Challenge[] {
  const order = shuffled([...TRENDS, TRENDS[Math.floor(r() * 3)]!], r);
  return order.map((kind, i) => ({
    id: `trend-${i}`,
    kind: 'trend',
    candles: seriesForTrend(kind, seed + i * 101, 16),
    reveal: [],
    options: [...TRENDS].map((t) => `trend-${t}`),
    correct: TRENDS.indexOf(kind),
    topic: `trend-${kind}`,
  }));
}

function patternChallenges(seed: number, r: () => number): Challenge[] {
  const picks = shuffled(PATTERNS, r).slice(0, PER_KIND);
  return picks.map((kind, i) => {
    const distractors = shuffled(
      PATTERNS.filter((p) => p !== kind),
      r,
    ).slice(0, 3);
    const options = shuffled([kind, ...distractors], r);
    return {
      id: `pattern-${i}`,
      kind: 'pattern',
      candles: seriesWithPattern(kind, seed + i * 211),
      reveal: [],
      options,
      correct: options.indexOf(kind),
      topic: kind,
    };
  });
}

function nextMoveChallenges(seed: number, r: () => number): Challenge[] {
  const picks: PatternKind[] = shuffled(LEANING, r).slice(0, PER_KIND);
  return picks.map((kind, i) => {
    const lean = PATTERN_LEAN[kind]!;
    const candles = seriesWithPattern(kind, seed + i * 307);
    const reveal = continueSeries(
      candles[candles.length - 1]!,
      4,
      seed + i * 13,
      lean === 'up' ? 0.013 : -0.013,
    );
    return {
      id: `nextmove-${i}`,
      kind: 'nextmove',
      candles,
      reveal,
      options: ['move-up', 'move-down'],
      correct: lean === 'up' ? 0 : 1,
      topic: `next-${kind}`,
    };
  });
}

export function buildChallenges(seed: number): Challenge[] {
  const r = rng(seed);
  return [
    ...trendChallenges(seed, r),
    ...patternChallenges(seed + 1, r),
    ...nextMoveChallenges(seed + 2, r),
  ];
}

export const maxScore = (challenges: readonly Challenge[]): number => challenges.length * POINTS;

export type Phase = 'intro' | 'question' | 'feedback' | 'done';

export interface Session {
  challenges: Challenge[];
  index: number;
  phase: Phase;
  score: number;
  correctCount: number;
  streak: number;
  bestStreak: number;
  last?: { choice: number; correct: boolean };
}

export function startSession(challenges: Challenge[]): Session {
  return {
    challenges,
    index: 0,
    phase: 'question',
    score: 0,
    correctCount: 0,
    streak: 0,
    bestStreak: 0,
  };
}

export const current = (s: Session): Challenge | undefined => s.challenges[s.index];

export function answer(s: Session, choice: number): Session {
  const c = current(s);
  if (!c || s.phase !== 'question' || choice < 0 || choice >= c.options.length) return s;
  const correct = choice === c.correct;
  const streak = correct ? s.streak + 1 : 0;
  return {
    ...s,
    phase: 'feedback',
    score: s.score + (correct ? POINTS : 0),
    correctCount: s.correctCount + (correct ? 1 : 0),
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
    last: { choice, correct },
  };
}

export function next(s: Session): Session {
  if (s.phase !== 'feedback') return s;
  const index = s.index + 1;
  if (index >= s.challenges.length) return { ...s, phase: 'done', last: undefined };
  return { ...s, index, phase: 'question', last: undefined };
}

export type Rank = 'paper' | 'swing' | 'desk' | 'quant' | 'guru';

export function rankFor(fraction: number): Rank {
  if (fraction >= 0.95) return 'guru';
  if (fraction >= 0.78) return 'quant';
  if (fraction >= 0.55) return 'desk';
  if (fraction >= 0.3) return 'swing';
  return 'paper';
}
