import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DAY_LENGTH_SECONDS,
  MAX_TICK_SECONDS,
  STORE_SYNC_SECONDS,
  WorldClock,
  advanceHours,
  formatClock,
  hoursFromDate,
  nightFactor,
  phaseOf,
  readClockParams,
  wrapHours,
} from './clock';

describe('wrapHours', () => {
  it('wraps into [0, 24)', () => {
    expect(wrapHours(0)).toBe(0);
    expect(wrapHours(24)).toBe(0);
    expect(wrapHours(25.5)).toBeCloseTo(1.5);
    expect(wrapHours(-2)).toBeCloseTo(22);
    expect(wrapHours(-48.5)).toBeCloseTo(23.5);
  });
  it('treats NaN and Infinity as midnight instead of poisoning the clock', () => {
    expect(wrapHours(Number.NaN)).toBe(0);
    expect(wrapHours(Infinity)).toBe(0);
  });
});

describe('hoursFromDate', () => {
  it('converts local time to fractional hours', () => {
    expect(hoursFromDate(new Date(2026, 9, 29, 9, 15, 0))).toBeCloseTo(9.25);
    expect(hoursFromDate(new Date(2026, 9, 29, 23, 59, 36))).toBeCloseTo(23.9933, 3);
    expect(hoursFromDate(new Date(2026, 9, 29, 0, 0, 0))).toBe(0);
  });
});

describe('advanceHours', () => {
  it('moves a full day in dayLengthSeconds of ticks', () => {
    let h = 6;
    const dt = 0.1;
    const ticks = Math.round(DEFAULT_DAY_LENGTH_SECONDS / dt);
    for (let i = 0; i < ticks; i++) h = advanceHours(h, dt);
    expect(h).toBeCloseTo(6, 1);
  });

  it('wraps past midnight', () => {
    // 1 real second of a 24 second day is exactly one game hour
    expect(advanceHours(23.5, 0.2, 24)).toBeCloseTo(23.7);
    expect(advanceHours(23.9, 0.2, 24)).toBeCloseTo(0.1);
  });

  it('scales with speed', () => {
    expect(advanceHours(0, 0.1, 24, 5)).toBeCloseTo(0.5);
  });

  it('clamps huge deltas (hidden tab) to MAX_TICK_SECONDS', () => {
    const jump = advanceHours(0, 60, 24);
    expect(jump).toBeCloseTo(MAX_TICK_SECONDS * (24 / 24));
  });

  it('ignores zero, negative and invalid input', () => {
    expect(advanceHours(5, 0)).toBe(5);
    expect(advanceHours(5, -1)).toBe(5);
    expect(advanceHours(5, Number.NaN)).toBe(5);
    expect(advanceHours(5, 1, 0)).toBe(5);
    expect(advanceHours(5, 1, 24, 0)).toBe(5);
    expect(advanceHours(29, 0)).toBe(5); // still wraps
  });
});

describe('formatClock', () => {
  it('formats 12 hour times', () => {
    expect(formatClock(0)).toBe('12:00 AM');
    expect(formatClock(9.25)).toBe('9:15 AM');
    expect(formatClock(12)).toBe('12:00 PM');
    expect(formatClock(21.5)).toBe('9:30 PM');
    expect(formatClock(23.99)).toBe('11:59 PM');
  });
  it('carries minutes that round up to 60', () => {
    expect(formatClock(9.9999)).toBe('10:00 AM');
    expect(formatClock(23.9999)).toBe('12:00 AM');
  });
});

describe('phaseOf and nightFactor', () => {
  it('splits the day at the documented boundaries', () => {
    expect(phaseOf(4.99)).toBe('night');
    expect(phaseOf(5)).toBe('dawn');
    expect(phaseOf(7)).toBe('day');
    expect(phaseOf(16.99)).toBe('day');
    expect(phaseOf(17)).toBe('dusk');
    expect(phaseOf(20)).toBe('night');
    expect(phaseOf(0)).toBe('night');
    expect(phaseOf(-1)).toBe('night'); // 23h
  });

  it('is 1 at night, 0 at midday, and smooth in between', () => {
    expect(nightFactor(2)).toBe(1);
    expect(nightFactor(22)).toBe(1);
    expect(nightFactor(12)).toBe(0);
    expect(nightFactor(9)).toBe(0);
    const dusk = [17, 17.5, 18, 18.5, 19, 19.5, 20].map(nightFactor);
    for (let i = 1; i < dusk.length; i++) expect(dusk[i]!).toBeGreaterThanOrEqual(dusk[i - 1]!);
    expect(nightFactor(18.5)).toBeCloseTo(0.5, 1);
    const dawn = [5, 5.5, 6, 6.5, 7].map(nightFactor);
    for (let i = 1; i < dawn.length; i++) expect(dawn[i]!).toBeLessThanOrEqual(dawn[i - 1]!);
  });

  it('has no jump across midnight', () => {
    expect(Math.abs(nightFactor(23.99) - nightFactor(0.01))).toBeLessThan(1e-9);
  });
});

describe('WorldClock', () => {
  it('starts where told and wraps the start value', () => {
    expect(new WorldClock({ startHours: 30 }).get()).toBeCloseTo(6);
  });

  it('does not advance while paused', () => {
    const clock = new WorldClock({ startHours: 10, paused: true });
    expect(clock.tick(0.2)).toBe(false);
    expect(clock.get()).toBe(10);
  });

  it('advances with dayLength and speed', () => {
    const clock = new WorldClock({ startHours: 0, dayLengthSeconds: 24, speed: 2 });
    clock.tick(0.1);
    expect(clock.get()).toBeCloseTo(0.2);
  });

  it('asks for a store sync only about every STORE_SYNC_SECONDS', () => {
    const clock = new WorldClock({ startHours: 0 });
    let syncs = 0;
    const dt = 1 / 60;
    const seconds = 3;
    for (let i = 0; i < seconds * 60; i++) if (clock.tick(dt)) syncs++;
    const expected = Math.floor(seconds / STORE_SYNC_SECONDS);
    expect(syncs).toBeGreaterThanOrEqual(expected - 1);
    expect(syncs).toBeLessThanOrEqual(expected + 1);
  });

  it('forces a sync right after set()', () => {
    const clock = new WorldClock({ startHours: 0 });
    clock.set(15);
    expect(clock.get()).toBe(15);
    expect(clock.tick(0.001)).toBe(true);
  });
});

describe('readClockParams', () => {
  it('reads valid overrides', () => {
    expect(readClockParams('?time=21.5&speed=10')).toEqual({ time: 21.5, speed: 10 });
    expect(readClockParams('?time=0')).toEqual({ time: 0 });
  });
  it('ignores invalid or out-of-range values', () => {
    expect(readClockParams('?time=abc&speed=-3')).toEqual({});
    expect(readClockParams('?time=25&speed=99999')).toEqual({});
    expect(readClockParams('')).toEqual({});
  });
});
