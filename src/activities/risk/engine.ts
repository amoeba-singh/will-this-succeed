import { rng } from '../charts/toolkit';

/** Risk Lab maths (C-12). Pure and simulated: invented holdings, fixed premiums, seeded randomness. */

// ---------- experiment 1: payoff terrain ----------

export type PositionKind = 'stock' | 'call' | 'put' | 'straddle';
export const POSITIONS: readonly PositionKind[] = ['stock', 'call', 'put', 'straddle'];

export const STRIKE = 1000;
export const PREMIUM = 20;
export const SPOT_MIN = 800;
export const SPOT_MAX = 1200;

/** Profit or loss at expiry for one unit, premium included. */
export function payoff(kind: PositionKind, spot: number): number {
  switch (kind) {
    case 'stock':
      return spot - STRIKE;
    case 'call':
      return Math.max(spot - STRIKE, 0) - PREMIUM;
    case 'put':
      return Math.max(STRIKE - spot, 0) - PREMIUM;
    case 'straddle':
      return Math.abs(spot - STRIKE) - 2 * PREMIUM;
  }
}

export function payoffCurve(kind: PositionKind, step = 10): { spot: number; pnl: number }[] {
  const out: { spot: number; pnl: number }[] = [];
  for (let s = SPOT_MIN; s <= SPOT_MAX; s += step) out.push({ spot: s, pnl: payoff(kind, s) });
  return out;
}

/** Worst loss inside the plotted range. Options can never lose more than the premium paid. */
export function worstLoss(kind: PositionKind): number {
  return Math.min(...payoffCurve(kind, 1).map((p) => p.pnl));
}

export function breakevens(kind: PositionKind): number[] {
  switch (kind) {
    case 'stock':
      return [STRIKE];
    case 'call':
      return [STRIKE + PREMIUM];
    case 'put':
      return [STRIKE - PREMIUM];
    case 'straddle':
      return [STRIKE - 2 * PREMIUM, STRIKE + 2 * PREMIUM];
  }
}

// ---------- experiment 2: shock slider ----------

export interface Holding {
  id: string;
  /** Sensitivity to the market: 1 moves with it, 0 ignores it, negative moves against it. */
  beta: number;
  weight: number;
}

/** Five invented holdings, equal weights. */
export const HOLDINGS: readonly Holding[] = [
  { id: 'banks', beta: 1.2, weight: 0.2 },
  { id: 'tech', beta: 0.9, weight: 0.2 },
  { id: 'chai', beta: 0.6, weight: 0.2 },
  { id: 'gold', beta: -0.2, weight: 0.2 },
  { id: 'realty', beta: 1.6, weight: 0.2 },
];

export const PORTFOLIO_VALUE = 100_000;
export const MAX_SHOCK = 0.2;

export interface ShockResult {
  /** Portfolio change as a fraction. */
  change: number;
  value: number;
  perHolding: { id: string; change: number }[];
}

export function shockImpact(
  holdings: readonly Holding[],
  shock: number,
  value = PORTFOLIO_VALUE,
): ShockResult {
  const perHolding = holdings.map((h) => ({ id: h.id, change: h.beta * shock }));
  const change = holdings.reduce((sum, h, i) => sum + h.weight * perHolding[i]!.change, 0);
  return { change, value: Math.round(value * (1 + change)), perHolding };
}

/** 0 (calm) to 1 (full panic): drives the flicker. */
export const panicLevel = (shock: number): number => Math.min(Math.abs(shock) / MAX_SHOCK, 1);

// ---------- experiment 3: diversification tank ----------

export const STOCK_SIGMA = 0.3;
export const CORRELATION = 0.35;
export const MAX_HOLDINGS = 20;

/** Standard deviation of an equal-weight portfolio of n similar stocks. */
export function portfolioSigma(n: number, sigma = STOCK_SIGMA, rho = CORRELATION): number {
  if (n < 1) return NaN;
  return sigma * Math.sqrt(1 / n + (1 - 1 / n) * rho);
}

/** The floor you cannot diversify away (the market part). */
export const sigmaFloor = (sigma = STOCK_SIGMA, rho = CORRELATION): number =>
  sigma * Math.sqrt(rho);

function gauss(r: () => number): number {
  return Math.sqrt(-2 * Math.log(Math.max(r(), 1e-9))) * Math.cos(2 * Math.PI * r());
}

/** Yearly returns of `trials` random equal-weight portfolios of n stocks (one shared market factor). */
export function simulateOutcomes(
  seed: number,
  n: number,
  trials = 400,
  sigma = STOCK_SIGMA,
  rho = CORRELATION,
): number[] {
  const r = rng(seed);
  const out: number[] = [];
  for (let t = 0; t < trials; t++) {
    const market = gauss(r);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      sum += sigma * (Math.sqrt(rho) * market + Math.sqrt(1 - rho) * gauss(r));
    }
    out.push(sum / n);
  }
  return out;
}

export function histogram(
  values: readonly number[],
  bins: number,
  min: number,
  max: number,
): number[] {
  const counts = Array.from({ length: bins }, () => 0);
  for (const v of values) {
    const i = Math.floor(((v - min) / (max - min)) * bins);
    counts[Math.min(Math.max(i, 0), bins - 1)]! += 1;
  }
  return counts;
}

export const stdDev = (values: readonly number[]): number => {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
};
