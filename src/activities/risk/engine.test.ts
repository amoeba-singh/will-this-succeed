import { describe, expect, it } from 'vitest';
import {
  HOLDINGS,
  PREMIUM,
  PORTFOLIO_VALUE,
  breakevens,
  histogram,
  panicLevel,
  payoff,
  payoffCurve,
  portfolioSigma,
  shockImpact,
  sigmaFloor,
  simulateOutcomes,
  stdDev,
  worstLoss,
  type PositionKind,
} from './engine';

describe('payoff terrain', () => {
  it('options lose at most the premium; stock can lose far more', () => {
    expect(worstLoss('call')).toBe(-PREMIUM);
    expect(worstLoss('put')).toBe(-PREMIUM);
    expect(worstLoss('straddle')).toBe(-2 * PREMIUM);
    expect(worstLoss('stock')).toBe(-200);
  });
  it('is zero at the breakevens', () => {
    for (const kind of ['stock', 'call', 'put', 'straddle'] as PositionKind[]) {
      for (const be of breakevens(kind)) expect(payoff(kind, be)).toBeCloseTo(0, 6);
    }
  });
  it('call is a slide up, put a slide down', () => {
    expect(payoff('call', 1200)).toBeGreaterThan(payoff('call', 1100));
    expect(payoff('put', 800)).toBeGreaterThan(payoff('put', 900));
    expect(payoffCurve('call')).toHaveLength(41);
  });
});

describe('shock', () => {
  it('is zero at zero shock and scales with it', () => {
    expect(shockImpact(HOLDINGS, 0).change).toBe(0);
    const down = shockImpact(HOLDINGS, -0.1);
    const double = shockImpact(HOLDINGS, -0.2);
    expect(down.change).toBeLessThan(0);
    expect(double.change).toBeCloseTo(down.change * 2, 6);
    expect(down.value).toBe(Math.round(PORTFOLIO_VALUE * (1 + down.change)));
  });
  it('the gold hedge moves against the market', () => {
    const r = shockImpact(HOLDINGS, -0.1);
    expect(r.perHolding.find((h) => h.id === 'gold')!.change).toBeGreaterThan(0);
  });
  it('panic is clamped 0..1', () => {
    expect(panicLevel(0)).toBe(0);
    expect(panicLevel(-0.1)).toBeCloseTo(0.5, 6);
    expect(panicLevel(0.9)).toBe(1);
  });
});

describe('diversification', () => {
  it('risk falls with more holdings but never below the market floor', () => {
    let last = Infinity;
    for (let n = 1; n <= 20; n++) {
      const s = portfolioSigma(n);
      expect(s).toBeLessThan(last);
      expect(s).toBeGreaterThan(sigmaFloor());
      last = s;
    }
  });
  it('simulation agrees with the formula and is deterministic', () => {
    expect(simulateOutcomes(3, 5, 50)).toEqual(simulateOutcomes(3, 5, 50));
    for (const n of [1, 5, 20]) {
      const sd = stdDev(simulateOutcomes(9, n, 3000));
      expect(sd).toBeGreaterThan(portfolioSigma(n) * 0.85);
      expect(sd).toBeLessThan(portfolioSigma(n) * 1.15);
    }
  });
  it('histogram keeps every value', () => {
    const v = simulateOutcomes(1, 3, 200);
    expect(histogram(v, 12, -1, 1).reduce((a, b) => a + b, 0)).toBe(200);
  });
});
