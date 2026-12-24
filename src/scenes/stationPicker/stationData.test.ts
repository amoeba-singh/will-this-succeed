import { describe, expect, it } from 'vitest';
import type { Station } from '@/contracts';
import {
  LINES,
  MAX_RIDE_SECONDS,
  MIN_RIDE_SECONDS,
  findStation,
  rideSeconds,
  searchStations,
  stations,
  stationsOnLine,
  validateStations,
} from './stationData';

const st = (over: Partial<Station>): Station => ({
  id: 'western-x',
  name: 'X',
  line: 'western',
  order: 0,
  rideMinutesToGoregaon: 10,
  verified: false,
  ...over,
});

describe('the shipped stations.json', () => {
  it('passes validation', () => {
    expect(validateStations(stations)).toEqual([]);
  });

  it('has every line populated', () => {
    for (const line of LINES) expect(stationsOnLine(line).length).toBeGreaterThan(0);
  });

  it('has contiguous order numbers per line', () => {
    for (const line of LINES) {
      const orders = stationsOnLine(line).map((s) => s.order);
      expect(orders).toEqual(orders.map((_, i) => i));
    }
  });

  it('puts every Goregaon station (rail and metro) at zero minutes and all others above zero', () => {
    const isGoregaon = (name: string) => name.startsWith('Goregaon');
    const goregaon = stations.filter((s) => isGoregaon(s.name));
    // Western, Harbour, Metro Line 2A (West) and Metro Line 7 (East)
    expect(goregaon.length).toBeGreaterThanOrEqual(4);
    goregaon.forEach((s) => expect(s.rideMinutesToGoregaon).toBe(0));
    for (const s of stations) {
      if (!isGoregaon(s.name)) expect(s.rideMinutesToGoregaon).toBeGreaterThan(0);
    }
  });

  it('gets further from Goregaon with every stop away from it on the Western line', () => {
    const western = stationsOnLine('western');
    const g = western.findIndex((s) => s.name === 'Goregaon');
    for (let i = g; i > 0; i--)
      expect(western[i - 1]!.rideMinutesToGoregaon).toBeGreaterThan(
        western[i]!.rideMinutesToGoregaon,
      );
    for (let i = g; i < western.length - 1; i++)
      expect(western[i + 1]!.rideMinutesToGoregaon).toBeGreaterThan(
        western[i]!.rideMinutesToGoregaon,
      );
  });

  it('keeps unverified data honest: nothing is marked verified yet', () => {
    // When a human completes H-01 they flip entries to true and this expectation should be removed.
    expect(stations.every((s) => s.verified === false)).toBe(true);
  });

  it('has an interchange hint on every Central branch station away from Dadar', () => {
    for (const s of stationsOnLine('central')) {
      if (s.name !== 'Dadar') expect(s.interchange).toBe('Dadar');
    }
  });
});

describe('validateStations', () => {
  it('reports structural problems', () => {
    const issues = validateStations([
      st({ id: 'a' }),
      st({ id: 'a' }), // duplicate id and duplicate order
      st({ id: 'b', name: ' ', order: 1 }),
      st({ id: 'c', order: -1 }),
      st({ id: 'd', order: 2, rideMinutesToGoregaon: 1.5 }),
      st({ id: 'e', order: 3, line: 'mars' as Station['line'] }),
      st({ id: 'Bad Id', order: 4 }),
    ]);
    const text = issues.map((i) => `${i.id}:${i.message}`).join('\n');
    expect(text).toContain('a:duplicate id');
    expect(text).toContain('duplicate order 0 on western');
    expect(text).toContain('b:name is empty');
    expect(text).toContain('c:order must be an integer >= 0');
    expect(text).toContain('d:rideMinutesToGoregaon must be an integer >= 0');
    expect(text).toContain('e:unknown line "mars"');
    expect(text).toContain('Bad Id:id must be a lowercase slug');
    expect(text).toContain('central:line has no stations');
  });

  it('rejects non-arrays', () => {
    expect(validateStations({})[0]?.message).toContain('not an array');
  });
});

describe('searchStations', () => {
  it('finds by prefix first, then by substring, ignoring case and punctuation', () => {
    const results = searchStations('and').map((s) => s.name);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]!.toLowerCase().startsWith('and')).toBe(true);
    expect(searchStations("KING'S").map((s) => s.name)).toContain("King's Circle");
    expect(searchStations('seawoods').map((s) => s.name)).toContain('Seawoods-Darave');
  });

  it('returns nothing for an empty or whitespace query and respects the limit', () => {
    expect(searchStations('')).toEqual([]);
    expect(searchStations('   ')).toEqual([]);
    expect(searchStations('a', stations, 3)).toHaveLength(3);
  });

  it('finds by id', () => {
    expect(findStation('western-andheri')?.name).toBe('Andheri');
    expect(findStation('nope')).toBeUndefined();
    expect(findStation(undefined)).toBeUndefined();
  });
});

describe('rideSeconds', () => {
  it('stays within 60 to 90 seconds for every station', () => {
    for (const s of stations) {
      const sec = rideSeconds(s);
      expect(sec).toBeGreaterThanOrEqual(MIN_RIDE_SECONDS);
      expect(sec).toBeLessThanOrEqual(MAX_RIDE_SECONDS);
    }
  });

  it('is monotonic in the real ride length and capped for the longest commutes', () => {
    expect(rideSeconds({ rideMinutesToGoregaon: 0 })).toBe(60);
    expect(rideSeconds({ rideMinutesToGoregaon: 45 })).toBe(75);
    expect(rideSeconds({ rideMinutesToGoregaon: 90 })).toBe(90);
    expect(rideSeconds({ rideMinutesToGoregaon: 500 })).toBe(90);
    expect(rideSeconds({ rideMinutesToGoregaon: 20 })).toBeLessThan(
      rideSeconds({ rideMinutesToGoregaon: 40 }),
    );
  });
});
