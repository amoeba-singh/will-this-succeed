import { describe, expect, it } from 'vitest';
import type { FloorId } from '@/contracts';
import { createFloorTransitioner, type FloorDeps } from './floorManager';

function harness(
  opts: { current?: FloorId | null; available?: FloorId[]; transitioning?: boolean } = {},
) {
  const log: string[] = [];
  let current: FloorId | null = opts.current ?? 'G';
  const deps: FloorDeps = {
    current: () => current,
    isAvailable: (f) => (opts.available ?? ['G', '1', '3']).includes(f),
    commit: (f, s) => {
      current = f;
      log.push(`commit:${f}@${s}`);
    },
    setFade: (b) => log.push(`fade:${b}`),
    setTransitioning: (b) => log.push(`busy:${b}`),
    isTransitioning: () => opts.transitioning ?? false,
    announce: (f) => log.push(`announce:${f}`),
    showRide: (f) => log.push(`ride:${f}`),
    sleep: async () => {},
  };
  return { log, t: createFloorTransitioner(deps, () => ({ fadeMs: 1, rideMs: 1, holdMs: 1 })) };
}

describe('floor transitioner', () => {
  it('fades, shows the ride, commits at from-lift, announces, fades in', async () => {
    const h = harness();
    expect(await h.t.goTo('3')).toBe(true);
    expect(h.log).toEqual([
      'busy:true',
      'fade:true',
      'ride:3',
      'commit:3@from-lift',
      'announce:3',
      'ride:null',
      'fade:false',
      'ride:null',
      'fade:false',
      'busy:false',
    ]);
  });

  it('skips the ride caption for stairs', async () => {
    const h = harness();
    await h.t.goTo('1', { ride: false, spawn: 'from-stairs' });
    expect(h.log).toContain('commit:1@from-stairs');
    expect(h.log).not.toContain('ride:1');
  });

  it('ignores unavailable, same-floor, invalid and busy requests', async () => {
    expect(await harness().t.goTo('5')).toBe(false);
    expect(await harness().t.goTo('G')).toBe(false);
    expect(await harness().t.goTo('nope' as FloorId)).toBe(false);
    expect(await harness({ transitioning: true }).t.goTo('1')).toBe(false);
    const h = harness();
    const first = h.t.goTo('1');
    expect(await h.t.goTo('3')).toBe(false); // overlaps the first
    await first;
  });
});
