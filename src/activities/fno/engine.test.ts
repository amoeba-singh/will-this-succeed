import { describe, expect, it } from 'vitest';
import {
  BROKERAGE,
  LOT_SIZE,
  advance,
  currentPremium,
  decayCost,
  exitRound,
  intrinsic,
  maxAffordableLots,
  newMarket,
  normCdf,
  openRound,
  pnlNow,
  premium,
  quote,
  settleWallet,
  strikeFor,
  takeawayFor,
  type Round,
} from './engine';

const market = newMarket(7);
const params = { side: 'call', moneyness: 'atm', expiry: 5, lots: 2 } as const;

describe('pricing', () => {
  it('normal CDF behaves', () => {
    expect(normCdf(0)).toBeCloseTo(0.5, 4);
    expect(normCdf(1.96)).toBeCloseTo(0.975, 2);
    expect(normCdf(-3) + normCdf(3)).toBeCloseTo(1, 4);
  });
  it('premium decays as days pass (theta), all else equal', () => {
    for (const side of ['call', 'put'] as const) {
      let last = Infinity;
      for (let d = 8; d >= 1; d--) {
        const p = premium(side, 1000, 1000, d);
        expect(p).toBeLessThan(last);
        last = p;
      }
    }
  });
  it('is at least intrinsic, equals intrinsic at expiry', () => {
    expect(premium('call', 1100, 1000, 3)).toBeGreaterThanOrEqual(100 - 0.01);
    expect(premium('put', 1100, 1000, 0)).toBe(0);
    expect(premium('call', 1100, 1000, 0)).toBe(intrinsic('call', 1100, 1000));
  });
  it('calls gain and puts lose as spot rises; ITM costs more than OTM', () => {
    expect(premium('call', 1050, 1000, 5)).toBeGreaterThan(premium('call', 1000, 1000, 5));
    expect(premium('put', 1050, 1000, 5)).toBeLessThan(premium('put', 1000, 1000, 5));
    const spot = 1000;
    const itm = premium('call', spot, strikeFor('call', spot, 'itm'), 5);
    const otm = premium('call', spot, strikeFor('call', spot, 'otm'), 5);
    expect(itm).toBeGreaterThan(otm);
  });
  it('strikes sit on the step grid on the right side', () => {
    expect(strikeFor('call', 1012, 'atm')).toBe(1000);
    expect(strikeFor('call', 1012, 'itm')).toBeLessThan(1000);
    expect(strikeFor('put', 1012, 'itm')).toBeGreaterThan(1000);
    expect(strikeFor('put', 1012, 'otm')).toBeLessThan(1000);
  });
});

describe('market', () => {
  it('is deterministic per seed', () => {
    expect(newMarket(3)).toEqual(newMarket(3));
    expect(newMarket(3)).not.toEqual(newMarket(4));
  });
});

describe('rounds', () => {
  it('opens with a cost of premium x lots + brokerage and refuses when unaffordable', () => {
    const q = quote(market, params);
    const r = openRound(market, params, 1_000_000)!;
    expect(r.cost).toBeCloseTo(q.premium * LOT_SIZE * 2 + BROKERAGE, 1);
    expect(openRound(market, params, 10)).toBeUndefined();
    expect(openRound(market, { ...params, lots: 0 }, 1e6)).toBeUndefined();
    expect(openRound(market, { ...params, lots: 9 }, 1e6)).toBeUndefined();
    expect(openRound(market, { ...params, expiry: 4 as never }, 1e6)).toBeUndefined();
  });
  it('starts roughly flat apart from brokerage, then closes at expiry', () => {
    let r = openRound(market, params, 1e6)!;
    expect(pnlNow(market, r)).toBeCloseTo(-BROKERAGE, 1);
    for (let i = 0; i < 5; i++) r = advance(market, r);
    expect(r.status).toBe('closed');
    expect(r.closedBy).toBe('expiry');
    expect(r.step).toBe(5);
    expect(advance(market, r)).toBe(r);
  });
  it('pnl math: proceeds minus cost, and the loss is capped at the cost', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const m = newMarket(seed);
      for (const side of ['call', 'put'] as const) {
        let r = openRound(m, { side, moneyness: 'otm', expiry: 3, lots: 1 }, 1e6)!;
        r = exitRound(m, r);
        expect(r.pnl).toBeCloseTo((r.proceeds ?? 0) - r.cost, 1);
        let held = openRound(m, { side, moneyness: 'otm', expiry: 3, lots: 1 }, 1e6)!;
        while (held.status === 'open') held = advance(m, held);
        expect(held.pnl!).toBeGreaterThanOrEqual(-held.cost - 0.01);
      }
    }
  });
  it('time decay alone shrinks a position when spot does not move', () => {
    // Fabricate a flat market so only theta acts.
    const flat = newMarket(1);
    const last = flat.history[flat.history.length - 1]!;
    flat.future = flat.future.map(() => ({ ...last, o: last.c, h: last.c, l: last.c }));
    let r = openRound(flat, { side: 'call', moneyness: 'atm', expiry: 5, lots: 1 }, 1e6)!;
    const start = currentPremium(flat, r);
    r = advance(flat, r);
    expect(currentPremium(flat, r)).toBeLessThan(start);
    expect(decayCost(r)).toBeGreaterThan(0);
  });
  it('wallet never goes negative and settles cost against proceeds', () => {
    let r = openRound(market, params, 1e6)!;
    r = exitRound(market, r);
    const after = settleWallet(100_000, r);
    expect(after).toBeCloseTo(100_000 + (r.pnl ?? 0), 1);
    const loser: Round = { ...r, cost: 500, proceeds: 0, pnl: -500 };
    expect(settleWallet(100, loser)).toBe(0);
    expect(settleWallet(100_000, { ...r, status: 'open' })).toBe(100_000);
  });
  it('maxAffordableLots respects the wallet and the cap', () => {
    expect(maxAffordableLots(market, { side: 'call', moneyness: 'atm', expiry: 5 }, 1e6)).toBe(5);
    expect(maxAffordableLots(market, { side: 'call', moneyness: 'atm', expiry: 5 }, 50)).toBe(0);
    const n = maxAffordableLots(market, { side: 'call', moneyness: 'atm', expiry: 5 }, 1_500);
    expect(
      openRound(
        market,
        { side: 'call', moneyness: 'atm', expiry: 5, lots: Math.max(n, 1) },
        1_500,
      ) !== undefined || n === 0,
    ).toBe(true);
  });
  it('picks a takeaway for every outcome', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const m = newMarket(seed);
      let r = openRound(
        m,
        { side: seed % 2 ? 'call' : 'put', moneyness: 'otm', expiry: 3, lots: 1 },
        1e6,
      )!;
      while (r.status === 'open') r = advance(m, r);
      expect(takeawayFor(m, r)).toBeTruthy();
    }
  });
});
