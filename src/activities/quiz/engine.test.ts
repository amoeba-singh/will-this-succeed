import { describe, expect, it } from 'vitest';
import type { QuizQuestion } from '@/contracts';
import quizData from '@/data/quiz.json';
import {
  ROUND_ORDER,
  ROUND_SIZE,
  audiencePoll,
  beginRound,
  buildRun,
  canUseLifeline,
  currentQuestion,
  fiftyFifty,
  maxScore,
  next,
  phoneFriend,
  rankFor,
  scoreAnswer,
  startSession,
  submit,
  applyLifeline,
} from './engine';

const pool = quizData as QuizQuestion[];

function seeded(seed = 1) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

describe('quiz data', () => {
  it('has at least 60 questions, all unverified, all well-formed, ids unique', () => {
    expect(pool.length).toBeGreaterThanOrEqual(60);
    expect(new Set(pool.map((q) => q.id)).size).toBe(pool.length);
    for (const q of pool) {
      expect(q.verified, q.id).toBe(false);
      expect(q.options, q.id).toHaveLength(4);
      expect(new Set(q.options).size, q.id).toBe(4);
      expect(q.options[q.answerIndex], q.id).toBeTruthy();
      expect(q.explanation.length, q.id).toBeGreaterThan(5);
      expect(q.wrongLine.length, q.id).toBeGreaterThan(3);
      expect([1, 2, 3]).toContain(q.difficulty);
    }
  });

  it('every round has enough questions and the correct slot is spread out', () => {
    for (const r of ROUND_ORDER) {
      const qs = pool.filter((q) => q.round === r);
      expect(qs.length).toBeGreaterThanOrEqual(ROUND_SIZE[r] * 2);
    }
    const slots = new Set(pool.map((q) => q.answerIndex));
    expect(slots.size).toBe(4);
  });
});

describe('buildRun', () => {
  it('builds four rounds of the right size, easiest first, deterministic for a seed', () => {
    const a = buildRun(pool, seeded(3));
    const b = buildRun(pool, seeded(3));
    expect(a.map((r) => r.id)).toEqual([...ROUND_ORDER]);
    expect(a.map((r) => r.questions.length)).toEqual(ROUND_ORDER.map((r) => ROUND_SIZE[r]));
    expect(a).toEqual(b);
    for (const r of a) {
      const d = r.questions.map((q) => q.difficulty);
      expect(d).toEqual([...d].sort());
    }
    const ids = a.flatMap((r) => r.questions.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('skips empty rounds and survives an empty pool', () => {
    expect(buildRun([], seeded())).toEqual([]);
    const onlyBasics = pool.filter((q) => q.round === 'basics');
    expect(buildRun(onlyBasics, seeded()).map((r) => r.id)).toEqual(['basics']);
  });
});

describe('scoring', () => {
  it('base points rise with difficulty, wrong answers score 0 and reset the streak', () => {
    expect(scoreAnswer({ difficulty: 1, correct: true, streak: 0 })).toEqual({
      points: 100,
      streak: 1,
    });
    expect(scoreAnswer({ difficulty: 3, correct: true, streak: 0 }).points).toBe(200);
    expect(scoreAnswer({ difficulty: 2, correct: false, streak: 5 })).toEqual({
      points: 0,
      streak: 0,
    });
  });

  it('streak bonus starts at the third in a row and is capped', () => {
    expect(scoreAnswer({ difficulty: 1, correct: true, streak: 1 }).points).toBe(100); // 2nd in a row
    expect(scoreAnswer({ difficulty: 1, correct: true, streak: 2 }).points).toBe(125); // 3rd
    expect(scoreAnswer({ difficulty: 1, correct: true, streak: 50 }).points).toBe(200); // cap +100
  });

  it('rapid round adds a speed bonus and clamps the timer fraction', () => {
    expect(scoreAnswer({ difficulty: 1, correct: true, streak: 0, timeLeft: 1 }).points).toBe(150);
    expect(scoreAnswer({ difficulty: 1, correct: true, streak: 0, timeLeft: 0 }).points).toBe(100);
    expect(scoreAnswer({ difficulty: 1, correct: true, streak: 0, timeLeft: 7 }).points).toBe(150);
    expect(scoreAnswer({ difficulty: 1, correct: true, streak: 0, timeLeft: -1 }).points).toBe(100);
  });

  it('maxScore equals a perfect, instant run', () => {
    const rounds = buildRun(pool, seeded(9));
    let s = startSession(rounds);
    while (s.phase !== 'done') {
      if (s.phase === 'roundIntro') s = beginRound(s);
      else if (s.phase === 'question') {
        const q = currentQuestion(s)!;
        s = submit(s, q.answerIndex, 1);
      } else s = next(s);
    }
    expect(s.score).toBe(maxScore(rounds));
    expect(s.correctCount).toBe(s.answeredCount);
  });

  it('ranks', () => {
    expect([0, 0.3, 0.55, 0.75, 0.9, 1].map(rankFor)).toEqual([
      'intern',
      'analyst',
      'associate',
      'vp',
      'md',
      'md',
    ]);
  });
});

describe('lifelines', () => {
  const q = pool[0]!;

  it('fifty-fifty removes exactly two wrong options and never the right one', () => {
    for (let seed = 1; seed < 40; seed++) {
      const removed = fiftyFifty(q, seeded(seed));
      expect(removed).toHaveLength(2);
      expect(new Set(removed).size).toBe(2);
      expect(removed).not.toContain(q.answerIndex);
    }
  });

  it('audience poll sums to 100 and usually favours the right answer', () => {
    let rightWins = 0;
    for (let seed = 1; seed <= 200; seed++) {
      for (const d of [1, 2, 3] as const) {
        const poll = audiencePoll({ ...q, difficulty: d }, seeded(seed));
        expect(poll.reduce((a, b) => a + b, 0)).toBe(100);
        expect(Math.min(...poll)).toBeGreaterThanOrEqual(0);
        if (d === 1) expect(poll[q.answerIndex]).toBeGreaterThanOrEqual(60);
        if (poll[q.answerIndex]! === Math.max(...poll)) rightWins++;
      }
    }
    expect(rightWins / 600).toBeGreaterThan(0.85);
  });

  it('phone a friend is right at roughly the stated rate and can be confidently wrong', () => {
    let right = 0;
    let confidentlyWrong = 0;
    const rand = seeded(5);
    for (let i = 0; i < 2000; i++) {
      const a = phoneFriend({ ...q, difficulty: 2 }, rand);
      if (a.right) {
        right++;
        expect(a.guess).toBe(q.answerIndex);
      } else {
        expect(a.guess).not.toBe(q.answerIndex);
        if (a.confidence === 'sure') confidentlyWrong++;
      }
    }
    expect(right / 2000).toBeGreaterThan(0.6);
    expect(right / 2000).toBeLessThan(0.7);
    expect(confidentlyWrong).toBeGreaterThan(0);
  });

  it('each lifeline works once per run, only in the question phase, never in rapid', () => {
    let s = beginRound(startSession(buildRun(pool, seeded(2))));
    expect(canUseLifeline(s, 'fifty')).toBe(true);
    s = applyLifeline(s, 'fifty', seeded(1));
    expect(s.hints.removed).toHaveLength(2);
    expect(canUseLifeline(s, 'fifty')).toBe(false);
    const again = applyLifeline(s, 'fifty', seeded(2));
    expect(again).toBe(s);
    // answering a removed option is refused
    const removedChoice = s.hints.removed[0]!;
    expect(submit(s, removedChoice)).toBe(s);
    // hints reset on the next question but the lifeline stays used
    s = next(submit(s, currentQuestion(s)!.answerIndex));
    expect(s.hints.removed).toEqual([]);
    expect(s.usedLifelines.fifty).toBe(true);

    // rapid round: lifelines unavailable
    const rapid = { ...beginRound(startSession(buildRun(pool, seeded(2)))) };
    const rapidIndex = rapid.rounds.findIndex((r) => r.id === 'rapid');
    const inRapid = { ...rapid, roundIndex: rapidIndex };
    expect(canUseLifeline(inRapid, 'poll')).toBe(false);
  });
});

describe('session flow', () => {
  it('ignores out-of-order calls and finishes after the last question', () => {
    const rounds = buildRun(pool, seeded(4));
    let s = startSession(rounds);
    expect(s.phase).toBe('roundIntro');
    expect(submit(s, 0)).toBe(s); // cannot answer before the round starts
    expect(next(s)).toBe(s);
    s = beginRound(s);
    expect(beginRound(s)).toBe(s);
    s = submit(s, null); // timeout counts as wrong
    expect(s.last?.timedOut).toBe(true);
    expect(s.streak).toBe(0);
    expect(submit(s, 0)).toBe(s); // already in feedback
    let questions = 1;
    while (s.phase !== 'done') {
      s = next(s);
      if (s.phase === 'roundIntro') s = beginRound(s);
      if (s.phase === 'question') {
        s = submit(s, 0);
        questions++;
      }
    }
    expect(questions).toBe(rounds.reduce((n, r) => n + r.questions.length, 0));
    expect(s.answeredCount).toBe(questions);
    expect(startSession([]).phase).toBe('done');
  });
});
