import { describe, expect, it } from 'vitest';
import { stations } from '@/scenes/stationPicker/stationData';
import { buildRoute } from './route';
import { rideStatus } from './ride';

describe('buildRoute', () => {
  it('every station gets a sensible route ending at Goregaon', () => {
    for (const s of stations) {
      const r = buildRoute(s);
      expect(r.stops.length, s.id).toBeGreaterThanOrEqual(1);
      expect(r.stops.at(-1)!.startsWith('Goregaon'), s.id).toBe(true);
      expect(r.stops.length, s.id).toBeLessThanOrEqual(45);
      for (let i = 1; i < r.stops.length; i++) expect(r.stops[i], s.id).not.toBe(r.stops[i - 1]);
      if (r.change) {
        expect(r.change.afterIndex).toBeGreaterThanOrEqual(0);
        expect(r.change.afterIndex).toBeLessThan(r.stops.length - 1 + 1);
        expect(r.stops[r.change.afterIndex]).toBe(r.change.at);
      }
    }
  });

  it('a western station south of Goregaon rides north through the right stops', () => {
    const r = buildRoute(stations.find((s) => s.id === 'western-andheri')!);
    expect(r.stops).toEqual(['Andheri', 'Jogeshwari', 'Ram Mandir', 'Goregaon']);
    expect(r.change).toBeUndefined();
  });

  it('a western station north of Goregaon rides south', () => {
    const r = buildRoute(stations.find((s) => s.id === 'western-borivali')!);
    expect(r.stops).toEqual(['Borivali', 'Kandivali', 'Malad', 'Goregaon']);
  });

  it('a central station changes at Dadar then follows the western line', () => {
    const r = buildRoute(stations.find((s) => s.id === 'central-masjid')!);
    expect(r.change?.at).toBe('Dadar');
    expect(r.stops).toContain('Andheri');
    expect(r.stops.filter((x) => x === 'Dadar')).toHaveLength(1);
  });

  it('harbour Panvel side changes at Wadala Road', () => {
    const panvel = stations.find((s) => s.name === 'Panvel')!;
    const r = buildRoute(panvel);
    expect(r.change?.at).toBe('Wadala Road');
    expect(r.stops[0]).toBe('Panvel');
  });

  it('"other" is a road trip', () => {
    const o = stations.find((s) => s.line === 'other')!;
    expect(buildRoute(o).road).toBe(true);
  });
});

describe('rideStatus', () => {
  it('starts at the first stop and ends done at the last', () => {
    const a = rideStatus(0, 60, 5);
    expect(a.stopIndex).toBe(0);
    expect(a.halted).toBe(true);
    const z = rideStatus(60, 60, 5);
    expect(z.done).toBe(true);
    expect(z.stopIndex).toBe(4);
    expect(z.speed).toBe(0);
  });

  it('is fast mid-hop and slow near stops', () => {
    // 5 stops = 4 hops of 15 s each
    expect(rideStatus(7.5, 60, 5).speed).toBeGreaterThan(0.95);
    expect(rideStatus(15, 60, 5).speed).toBeLessThan(0.2);
  });

  it('survives a single stop and nonsense input', () => {
    expect(rideStatus(10, 60, 1).stopIndex).toBe(0);
    expect(rideStatus(-5, 0, 3).progress).toBe(0);
    expect(rideStatus(5, 60, 2).nextIndex).toBe(1);
  });
});
