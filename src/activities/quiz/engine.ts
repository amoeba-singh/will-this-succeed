import type { QuizQuestion } from '@/contracts';

/**
 * Quiz engine (C-03). Pure: no React, no timers, no Math.random unless a caller passes it in.
 * The UI drives a session through startSession / beginRound / submit / next / useLifeline.
 */
export type RoundId = QuizQuestion['round'];
export const ROUND_ORDER: readonly RoundId[] = ['basics', 'indian', 'rapid', 'acronym'];
export const ROUND_SIZE: Record<RoundId, number> = { basics: 4, indian: 4, rapid: 5, acronym: 4 };
/** Seconds per question in the rapid-fire round. */
export const RAPID_SECONDS = 12;
export const RAPID_BONUS_MAX = 50;

export type Rand = () => number;

export interface Round {
  id: RoundId;
  questions: QuizQuestion[];
}

function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rand() * (i + 1)));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Picks each round's questions at random, easiest first. Skips rounds with no questions. */
export function buildRun(pool: readonly QuizQuestion[], rand: Rand = Math.random): Round[] {
  const rounds: Round[] = [];
  for (const id of ROUND_ORDER) {
    const picked = shuffle(
      pool.filter((q) => q.round === id),
      rand,
    ).slice(0, ROUND_SIZE[id]);
    if (picked.length === 0) continue;
    picked.sort((a, b) => a.difficulty - b.difficulty);
    rounds.push({ id, questions: picked });
  }
  return rounds;
}

export interface ScoreInput {
  difficulty: 1 | 2 | 3;
  correct: boolean;
  /** Correct answers in a row before this one. */
  streak: number;
  /** Rapid round only: fraction of the timer remaining, 0 to 1. */
  timeLeft?: number;
}

export function scoreAnswer(input: ScoreInput): { points: number; streak: number } {
  if (!input.correct) return { points: 0, streak: 0 };
  const streak = input.streak + 1;
  const base = 100 + 50 * (input.difficulty - 1);
  const streakBonus = Math.min(100, 25 * Math.max(0, streak - 2));
  const speed =
    input.timeLeft === undefined
      ? 0
      : Math.round(RAPID_BONUS_MAX * Math.min(1, Math.max(0, input.timeLeft)));
  return { points: base + streakBonus + speed, streak };
}

/** The best possible score for a run (every answer right, instantly, streak never broken). */
export function maxScore(rounds: readonly Round[]): number {
  let total = 0;
  let streak = 0;
  for (const r of rounds) {
    for (const q of r.questions) {
      const s = scoreAnswer({
        difficulty: q.difficulty,
        correct: true,
        streak,
        timeLeft: r.id === 'rapid' ? 1 : undefined,
      });
      total += s.points;
      streak = s.streak;
    }
  }
  return total;
}

export type RankId = 'intern' | 'analyst' | 'associate' | 'vp' | 'md';

export function rankFor(ratio: number): RankId {
  if (ratio >= 0.9) return 'md';
  if (ratio >= 0.75) return 'vp';
  if (ratio >= 0.55) return 'associate';
  if (ratio >= 0.3) return 'analyst';
  return 'intern';
}

// ---- lifelines -----------------------------------------------------------------------------

export type LifelineKind = 'fifty' | 'poll' | 'phone';
export const LIFELINES: readonly LifelineKind[] = ['fifty', 'poll', 'phone'];

/** Removes two wrong options. Returns their indices, sorted. */
export function fiftyFifty(q: QuizQuestion, rand: Rand = Math.random): number[] {
  const wrong = [0, 1, 2, 3].filter((i) => i !== q.answerIndex);
  return shuffle(wrong, rand).slice(0, 2).sort();
}

/** Audience poll percentages for the four options. Always integers that sum to 100. */
export function audiencePoll(q: QuizQuestion, rand: Rand = Math.random): number[] {
  const wrongIdx = [0, 1, 2, 3].filter((i) => i !== q.answerIndex);
  let correctShare: number;
  let leader: number | undefined;
  if (q.difficulty === 3 && rand() < 0.12) {
    // the audience is confidently wrong
    correctShare = 20 + Math.floor(rand() * 11);
    leader = wrongIdx[Math.min(2, Math.floor(rand() * 3))];
  } else {
    const [lo, span] = q.difficulty === 1 ? [60, 21] : q.difficulty === 2 ? [45, 21] : [30, 21];
    correctShare = lo + Math.floor(rand() * span);
  }
  const rest = 100 - correctShare;
  const weights = wrongIdx.map((i) => (i === leader ? 3 : 1) * (0.4 + rand()));
  const sum = weights.reduce((a, b) => a + b, 0);
  const result = [0, 0, 0, 0];
  result[q.answerIndex] = correctShare;
  let given = 0;
  wrongIdx.forEach((idx, k) => {
    const share = k === wrongIdx.length - 1 ? rest - given : Math.floor((weights[k]! / sum) * rest);
    result[idx] = share;
    given += share;
  });
  return result;
}

export type PhoneConfidence = 'sure' | 'maybe' | 'clueless';
export interface PhoneAnswer {
  guess: number;
  confidence: PhoneConfidence;
  /** Whether the friend's guess is actually right (the UI never says so). */
  right: boolean;
}

/** A friend who is usually helpful and occasionally very confident about the wrong answer. */
export function phoneFriend(q: QuizQuestion, rand: Rand = Math.random): PhoneAnswer {
  const accuracy = q.difficulty === 1 ? 0.85 : q.difficulty === 2 ? 0.65 : 0.45;
  if (rand() < accuracy) {
    return { guess: q.answerIndex, confidence: rand() < 0.6 ? 'sure' : 'maybe', right: true };
  }
  const wrong = [0, 1, 2, 3].filter((i) => i !== q.answerIndex);
  const guess = wrong[Math.min(2, Math.floor(rand() * 3))]!;
  return { guess, confidence: rand() < 0.5 ? 'sure' : 'clueless', right: false };
}

// ---- session -------------------------------------------------------------------------------

export type Phase = 'roundIntro' | 'question' | 'feedback' | 'done';

export interface Hints {
  removed: number[];
  poll?: number[];
  phone?: PhoneAnswer;
}

export interface LastResult {
  correct: boolean;
  choice: number | null;
  points: number;
  /** True when the player ran out of time (rapid round). */
  timedOut: boolean;
}

export interface Session {
  rounds: Round[];
  roundIndex: number;
  questionIndex: number;
  phase: Phase;
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  answeredCount: number;
  usedLifelines: Record<LifelineKind, boolean>;
  hints: Hints;
  last?: LastResult;
}

export function startSession(rounds: Round[]): Session {
  return {
    rounds,
    roundIndex: 0,
    questionIndex: 0,
    phase: rounds.length > 0 ? 'roundIntro' : 'done',
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    answeredCount: 0,
    usedLifelines: { fifty: false, poll: false, phone: false },
    hints: { removed: [] },
  };
}

export const currentRound = (s: Session): Round | undefined => s.rounds[s.roundIndex];
export const currentQuestion = (s: Session): QuizQuestion | undefined =>
  currentRound(s)?.questions[s.questionIndex];
export const totalQuestions = (s: Session): number =>
  s.rounds.reduce((n, r) => n + r.questions.length, 0);

export function beginRound(s: Session): Session {
  if (s.phase !== 'roundIntro') return s;
  return { ...s, phase: 'question', questionIndex: 0, hints: { removed: [] } };
}

/**
 * Answer the current question. `choice` null means "ran out of time". `timeLeft` is the fraction
 * of the rapid timer remaining (ignored outside the rapid round). Ignored if not in 'question'.
 */
export function submit(s: Session, choice: number | null, timeLeft?: number): Session {
  const q = currentQuestion(s);
  const round = currentRound(s);
  if (s.phase !== 'question' || !q || !round) return s;
  if (choice !== null && s.hints.removed.includes(choice)) return s; // option already removed
  const correct = choice === q.answerIndex;
  const scored = scoreAnswer({
    difficulty: q.difficulty,
    correct,
    streak: s.streak,
    timeLeft: round.id === 'rapid' ? timeLeft : undefined,
  });
  return {
    ...s,
    phase: 'feedback',
    score: s.score + scored.points,
    streak: scored.streak,
    bestStreak: Math.max(s.bestStreak, scored.streak),
    correctCount: s.correctCount + (correct ? 1 : 0),
    answeredCount: s.answeredCount + 1,
    last: { correct, choice, points: scored.points, timedOut: choice === null },
  };
}

/** Move on after feedback: next question, next round intro, or done. */
export function next(s: Session): Session {
  if (s.phase !== 'feedback') return s;
  const round = currentRound(s);
  if (!round) return { ...s, phase: 'done' };
  if (s.questionIndex + 1 < round.questions.length) {
    return {
      ...s,
      phase: 'question',
      questionIndex: s.questionIndex + 1,
      hints: { removed: [] },
      last: undefined,
    };
  }
  if (s.roundIndex + 1 < s.rounds.length) {
    return {
      ...s,
      phase: 'roundIntro',
      roundIndex: s.roundIndex + 1,
      questionIndex: 0,
      hints: { removed: [] },
      last: undefined,
    };
  }
  return { ...s, phase: 'done', last: undefined };
}

export function canUseLifeline(s: Session, kind: LifelineKind): boolean {
  return s.phase === 'question' && currentRound(s)?.id !== 'rapid' && !s.usedLifelines[kind];
}

/** Uses a lifeline on the current question (once per run each, never in the rapid round). */
export function applyLifeline(s: Session, kind: LifelineKind, rand: Rand = Math.random): Session {
  const q = currentQuestion(s);
  if (!q || !canUseLifeline(s, kind)) return s;
  const hints: Hints = { ...s.hints };
  if (kind === 'fifty') hints.removed = fiftyFifty(q, rand);
  if (kind === 'poll') hints.poll = audiencePoll(q, rand);
  if (kind === 'phone') hints.phone = phoneFriend(q, rand);
  return { ...s, hints, usedLifelines: { ...s.usedLifelines, [kind]: true } };
}
