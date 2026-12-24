import { describe, expect, it } from 'vitest';
import { WorldClock } from './clock';
import {
  EVENT_WINDOWS,
  activeEvent,
  dayKind,
  daySeed,
  inWindow,
  readEventParam,
  type DayKind,
} from './worldEvents';

describe('world events', () => {
  it('windows are inside a day and the festival is an evening', () => {
    for (const [a, b] of Object.values(EVENT_WINDOWS)) {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThanOrEqual(24);
      expect(a).toBeLessThan(b);
    }
    expect(inWindow('festival', 20)).toBe(true);
    expect(inWindow('festival', 12)).toBe(false);
    expect(inWindow('monsoon', 16)).toBe(true);
  });

  it('is deterministic per day and varied across days', () => {
    expect(dayKind(1234)).toBe(dayKind(1234));
    const kinds = new Set<DayKind>();
    for (let d = 0; d < 60; d++) kinds.add(dayKind(daySeed(new Date(2026, 11, 17), d)));
    expect(kinds).toEqual(new Set(['festival', 'monsoon', 'clear']));
  });

  it('a different in-game day or date changes the seed', () => {
    const d = new Date(2026, 11, 17);
    expect(daySeed(d, 0)).not.toBe(daySeed(d, 1));
    expect(daySeed(d, 0)).not.toBe(daySeed(new Date(2026, 11, 18), 0));
  });

  it('only fires inside its window unless forced', () => {
    let festivalSeed = -1;
    for (let s = 0; s < 200 && festivalSeed < 0; s++)
      if (dayKind(s) === 'festival') festivalSeed = s;
    expect(activeEvent(20, festivalSeed)).toBe('festival');
    expect(activeEvent(10, festivalSeed)).toBeNull();
    expect(activeEvent(10, festivalSeed, 'monsoon')).toBe('monsoon');
  });

  it('reads ?event= and ignores junk', () => {
    expect(readEventParam('?event=festival')).toBe('festival');
    expect(readEventParam('?event=monsoon&time=3')).toBe('monsoon');
    expect(readEventParam('?event=eclipse')).toBeUndefined();
    expect(readEventParam('')).toBeUndefined();
  });
});

describe('clock day counter', () => {
  it('counts each midnight', () => {
    const c = new WorldClock({ startHours: 23.9, dayLengthSeconds: 24, speed: 1 });
    expect(c.days).toBe(0);
    c.tick(0.2);
    c.tick(0.2);
    expect(c.days).toBe(1);
  });
});
