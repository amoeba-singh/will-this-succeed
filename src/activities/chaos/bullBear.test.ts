import { describe, expect, it } from 'vitest';
import {
  finished,
  playerScore,
  simulate,
  startTug,
  stepTug,
  tierFor,
  TICKS,
  won,
} from './bullBear';
import { rng } from '../charts/toolkit';

describe('bull vs bear', () => {
  it('is deterministic and always ends after TICKS', () => {
    const a = simulate(3, 'bull', 1);
    expect(a).toEqual(simulate(3, 'bull', 1));
    expect(a.tick).toBe(TICKS);
    expect(finished(a)).toBe(true);
  });
  it('stays inside 0-100 however hard anyone pushes', () => {
    expect(simulate(1, 'bull', 50).meter).toBe(100);
    expect(simulate(1, 'bear', 50).meter).toBe(0);
    expect(simulate(1, 'bull', 0).meter).toBeGreaterThanOrEqual(0);
  });
  it('pressing wins, idling loses, mirrored for each side', () => {
    for (let seed = 1; seed <= 20; seed++) {
      expect(won(simulate(seed, 'bull', 2), 'bull')).toBe(true);
      expect(won(simulate(seed, 'bear', 2), 'bear')).toBe(true);
      expect(won(simulate(seed, 'bull', 0), 'bull')).toBe(false);
    }
  });
  it('a steady 8 clicks a second beats the AI most of the time', () => {
    let wins = 0;
    for (let seed = 1; seed <= 50; seed++) if (won(simulate(seed, 'bull', 0.8), 'bull')) wins++;
    expect(wins).toBeGreaterThan(40);
  });
  it('score is mirrored by side, tiers are ordered', () => {
    const t = { meter: 70, tick: 0 };
    expect(playerScore(t, 'bull')).toBe(70);
    expect(playerScore(t, 'bear')).toBe(30);
    expect(tierFor(10)).toBe('crushed');
    expect(tierFor(40)).toBe('close');
    expect(tierFor(60)).toBe('won');
    expect(tierFor(95)).toBe('dominated');
    expect(stepTug(startTug(), 0, 'bull', rng(1)).tick).toBe(1);
  });
});
