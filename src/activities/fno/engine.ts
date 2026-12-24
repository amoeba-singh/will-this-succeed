import { generateSeries, type Candle } from '../charts/toolkit';

/**
 * Mock F&O engine (C-10). Educational simulation only: a seeded price path, a simplified
 * Black-Scholes premium with time decay, virtual money. Long options only, so the most a player
 * can lose is the premium paid. No live data, no advice.
 */
export type Side = 'call' | 'put';
export type Moneyness = 'itm' | 'atm' | 'otm';

export const LOT_SIZE = 50;
export const MAX_LOTS = 5;
export const BROKERAGE = 20;
/** Annualised volatility of the simulated index, and trading days per year. */
export const SIGMA = 0.35;
export const DAYS_PER_YEAR = 252;
export const EXPIRIES = [3, 5, 8] as const;
export const STRIKE_STEP = 25;
export const HISTORY = 24;
export const MAX_EXPIRY = 8;
export const REFILL_BELOW = 1_000;

// ---------- pricing ----------

/** Standard normal CDF (Abramowitz and Stegun 7.1.26). */
export function normCdf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const poly =
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return 0.5 * (1 + sign * (1 - poly * Math.exp(-z * z)));
}

export function intrinsic(side: Side, spot: number, strike: number): number {
  return Math.max(side === 'call' ? spot - strike : strike - spot, 0);
}

/** Black-Scholes premium per unit with zero interest. `daysLeft` of 0 returns intrinsic value. */
export function premium(side: Side, spot: number, strike: number, daysLeft: number): number {
  if (daysLeft <= 0) return round2(intrinsic(side, spot, strike));
  const t = daysLeft / DAYS_PER_YEAR;
  const v = SIGMA * Math.sqrt(t);
  const d1 = (Math.log(spot / strike) + 0.5 * v * v) / v;
  const d2 = d1 - v;
  const value =
    side === 'call'
      ? spot * normCdf(d1) - strike * normCdf(d2)
      : strike * normCdf(-d2) - spot * normCdf(-d1);
  return round2(Math.max(value, 0.05));
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/** The strike for a moneyness choice: ATM is the nearest step, ITM/OTM one step either side. */
export function strikeFor(side: Side, spot: number, moneyness: Moneyness): number {
  const atm = Math.round(spot / STRIKE_STEP) * STRIKE_STEP;
  if (moneyness === 'atm') return atm;
  const towardsItm = side === 'call' ? -STRIKE_STEP : STRIKE_STEP;
  return moneyness === 'itm' ? atm + towardsItm : atm - towardsItm;
}

// ---------- market ----------

export interface Market {
  seed: number;
  /** Candles the player can see before the round starts. */
  history: Candle[];
  /** Candles that unfold during the round (hidden until played). */
  future: Candle[];
}

const DAILY_VOL = SIGMA / Math.sqrt(DAYS_PER_YEAR);

export function newMarket(seed: number): Market {
  const all = generateSeries(seed, HISTORY + MAX_EXPIRY, { start: 1000, drift: 0, vol: DAILY_VOL });
  return { seed, history: all.slice(0, HISTORY), future: all.slice(HISTORY) };
}

// ---------- rounds ----------

export interface RoundParams {
  side: Side;
  moneyness: Moneyness;
  expiry: number;
  lots: number;
}

export interface Round extends RoundParams {
  strike: number;
  entrySpot: number;
  entryPremium: number;
  /** Money paid out up front: premium x lot size x lots + brokerage. */
  cost: number;
  /** Candles played so far, 0 to expiry. */
  step: number;
  status: 'open' | 'closed';
  /** How the round ended. */
  closedBy?: 'exit' | 'expiry';
  exitPremium?: number;
  /** Money back at close (premium x lot size x lots). */
  proceeds?: number;
  pnl?: number;
}

export const spotAt = (m: Market, step: number): number =>
  step === 0 ? m.history[m.history.length - 1]!.c : m.future[step - 1]!.c;

export const daysLeft = (r: Round): number => r.expiry - r.step;

export function quote(
  m: Market,
  p: RoundParams,
): { strike: number; premium: number; cost: number } {
  const spot = spotAt(m, 0);
  const strike = strikeFor(p.side, spot, p.moneyness);
  const prem = premium(p.side, spot, strike, p.expiry);
  return { strike, premium: prem, cost: round2(prem * LOT_SIZE * p.lots + BROKERAGE) };
}

export function maxAffordableLots(m: Market, p: Omit<RoundParams, 'lots'>, wallet: number): number {
  const one = quote(m, { ...p, lots: 1 }).cost;
  const perLot = one - BROKERAGE;
  if (perLot <= 0) return 0;
  return Math.max(0, Math.min(MAX_LOTS, Math.floor((wallet - BROKERAGE) / perLot)));
}

/** Open a round. Returns undefined when the wallet cannot cover the cost or the inputs are invalid. */
export function openRound(m: Market, p: RoundParams, wallet: number): Round | undefined {
  if (!EXPIRIES.includes(p.expiry as (typeof EXPIRIES)[number])) return undefined;
  if (!Number.isInteger(p.lots) || p.lots < 1 || p.lots > MAX_LOTS) return undefined;
  const q = quote(m, p);
  if (q.cost > wallet) return undefined;
  return {
    ...p,
    strike: q.strike,
    entrySpot: spotAt(m, 0),
    entryPremium: q.premium,
    cost: q.cost,
    step: 0,
    status: 'open',
  };
}

/** What the position is worth per unit right now. */
export function currentPremium(m: Market, r: Round): number {
  return premium(r.side, spotAt(m, r.step), r.strike, daysLeft(r));
}

/** Unrealised (or final) profit and loss, brokerage included. */
export function pnlNow(m: Market, r: Round): number {
  if (r.status === 'closed') return r.pnl ?? 0;
  return round2(currentPremium(m, r) * LOT_SIZE * r.lots - r.cost);
}

function close(m: Market, r: Round, closedBy: 'exit' | 'expiry'): Round {
  const exitPremium = currentPremium(m, r);
  const proceeds = round2(exitPremium * LOT_SIZE * r.lots);
  return {
    ...r,
    status: 'closed',
    closedBy,
    exitPremium,
    proceeds,
    pnl: round2(proceeds - r.cost),
  };
}

/** Play the next candle. Closes the round automatically at expiry. */
export function advance(m: Market, r: Round): Round {
  if (r.status !== 'open') return r;
  const moved = { ...r, step: r.step + 1 };
  return moved.step >= moved.expiry ? close(m, moved, 'expiry') : moved;
}

/** Sell the position now. */
export function exitRound(m: Market, r: Round): Round {
  return r.status === 'open' ? close(m, r, 'exit') : r;
}

// ---------- wallet and takeaways ----------

/** Wallet after a round: you paid `cost` on entry and got `proceeds` back. Never negative. */
export function settleWallet(wallet: number, r: Round): number {
  if (r.status !== 'closed') return wallet;
  return Math.max(0, round2(wallet - r.cost + (r.proceeds ?? 0)));
}

export const needsRefill = (wallet: number): boolean => wallet < REFILL_BELOW;

export type Takeaway =
  'bigWin' | 'win' | 'rightButDecay' | 'lossDirection' | 'expiredWorthless' | 'smallLoss';

/** One honest lesson per round, chosen from what actually happened. */
export function takeawayFor(m: Market, r: Round): Takeaway {
  const pnl = r.pnl ?? 0;
  const spot = spotAt(m, r.step);
  const moved = r.side === 'call' ? spot - r.entrySpot : r.entrySpot - spot;
  if (pnl > 0) return pnl >= r.cost ? 'bigWin' : 'win';
  if (r.closedBy === 'expiry' && (r.exitPremium ?? 0) <= 0.05) return 'expiredWorthless';
  if (moved > 0) return 'rightButDecay';
  if (pnl < -0.5 * r.cost) return 'lossDirection';
  return 'smallLoss';
}

/** How much of the premium the clock alone took: today's price at the entry spot vs. with fewer days. */
export function decayCost(r: Round): number {
  const held = premium(r.side, r.entrySpot, r.strike, r.expiry - r.step);
  return round2((r.entryPremium - held) * LOT_SIZE * r.lots);
}
