import { describe, expect, it } from 'vitest';
import { COUNT, spawn, step } from './confetti';
import { rng } from '@/activities/charts/toolkit';

describe('confetti', () => {
  it('spawns a full, deterministic burst above the screen', () => {
    const a = spawn(800, rng(1));
    expect(a).toHaveLength(COUNT);
    expect(a).toEqual(spawn(800, rng(1)));
    expect(a.every((p) => p.y < 0)).toBe(true);
  });
  it('falls over time and eventually empties', () => {
    let ps = spawn(800, rng(2));
    const y0 = ps[0]!.y;
    ps = step(ps, 0.1, 600);
    expect(ps[0]!.y).toBeGreaterThan(y0);
    for (let i = 0; i < 400 && ps.length > 0; i++) ps = step(ps, 0.1, 600);
    expect(ps).toHaveLength(0);
  });
});
