import { describe, expect, it } from 'vitest';
import {
  ROUNDS,
  SECONDS,
  applySlip,
  buildRounds,
  formatTicket,
  maxScore,
  sameTicket,
  scoreAnswer,
  SLIPS,
} from './fatFinger';

describe('fat finger', () => {
  it('has exactly one correct ticket per round, and every wrong one differs', () => {
    for (let seed = 1; seed <= 40; seed++) {
      for (const round of buildRounds(seed)) {
        expect(round.tickets).toHaveLength(3);
        expect(round.tickets.filter((t) => sameTicket(t, round.intent))).toHaveLength(1);
        expect(sameTicket(round.tickets[round.correct]!, round.intent)).toBe(true);
        expect(new Set(round.tickets.map(formatTicket)).size).toBe(3);
        expect(new Set(round.slips).size).toBe(2);
      }
    }
  });
  it('is deterministic and the right length', () => {
    expect(buildRounds(5)).toEqual(buildRounds(5));
    expect(buildRounds(5)).toHaveLength(ROUNDS);
  });
  it('every slip really changes the ticket', () => {
    const base = { side: 'Buy', qty: 100, price: 250.5 } as const;
    for (const s of SLIPS) expect(sameTicket(applySlip(base, s), base)).toBe(false);
  });
  it('scores right answers with a speed bonus, wrong with zero', () => {
    expect(scoreAnswer(false, SECONDS)).toBe(0);
    expect(scoreAnswer(true, 0)).toBe(100);
    expect(scoreAnswer(true, SECONDS)).toBe(150);
    expect(maxScore()).toBe(ROUNDS * 150);
  });
});
