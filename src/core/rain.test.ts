import { describe, expect, it } from 'vitest';
import { rng } from '@/activities/charts/toolkit';
import { BOX, DROPS, seedDrops, stepDrops, toSegments } from './rain';

describe('rain', () => {
  it('seeds drops inside the box, deterministically', () => {
    const a = seedDrops(DROPS, rng(1));
    expect(a).toHaveLength(DROPS * 3);
    expect(a).toEqual(seedDrops(DROPS, rng(1)));
    for (let i = 0; i < a.length; i += 3) {
      expect(Math.abs(a[i]!)).toBeLessThanOrEqual(BOX.w / 2);
      expect(a[i + 1]!).toBeGreaterThanOrEqual(0);
      expect(a[i + 1]!).toBeLessThanOrEqual(BOX.h);
    }
  });
  it('drops fall and wrap to stay inside the box', () => {
    const a = seedDrops(50, rng(2));
    const before = a[1]!;
    stepDrops(a, 0.01);
    expect(a[1]!).toBeLessThan(before + 1e-9);
    for (let n = 0; n < 500; n++) stepDrops(a, 0.05);
    for (let i = 1; i < a.length; i += 3) {
      expect(a[i]!).toBeGreaterThanOrEqual(0);
      expect(a[i]!).toBeLessThanOrEqual(BOX.h);
    }
  });
  it('makes a head and a tail for every drop', () => {
    const a = seedDrops(10, rng(3));
    const out = new Float32Array(10 * 6);
    toSegments(a, out);
    expect(out[4]! - out[1]!).toBeGreaterThan(0);
  });
});

import { easeWet, npcLinesKey, wetFog, wetLight } from './rain';

describe('monsoon helpers', () => {
  it('eases wetness up and down and never overshoots', () => {
    let w = 0;
    for (let i = 0; i < 100; i++) w = easeWet(w, true, 0.05);
    expect(w).toBe(1);
    for (let i = 0; i < 100; i++) w = easeWet(w, false, 0.05);
    expect(w).toBe(0);
    expect(easeWet(0.5, true, 0.1)).toBeGreaterThan(0.5);
  });
  it('fog closes in and light softens under rain', () => {
    expect(wetFog(70, 230, 0)).toEqual([70, 230]);
    const [n, f] = wetFog(70, 230, 1);
    expect(n).toBeLessThan(70);
    expect(f).toBeLessThan(230);
    expect(wetLight(1)).toBeLessThan(wetLight(0));
    expect(wetLight(0)).toBe(1);
  });
  it('NPCs use rain lines only when raining and when they have them', () => {
    const has = (p: string) => p === 'npc.raju.rain';
    expect(npcLinesKey('raju', true, has)).toBe('npc.raju.rain');
    expect(npcLinesKey('raju', false, has)).toBe('npc.raju.lines');
    expect(npcLinesKey('guard', true, has)).toBe('npc.guard.lines');
    const hasFestival = (path: string) => path === 'npc.raju.festival' || path === 'npc.raju.rain';
    expect(npcLinesKey('raju', false, hasFestival, true)).toBe('npc.raju.festival');
    expect(npcLinesKey('raju', true, hasFestival, true)).toBe('npc.raju.rain');
    expect(npcLinesKey('guard', false, hasFestival, true)).toBe('npc.guard.lines');
  });
});
