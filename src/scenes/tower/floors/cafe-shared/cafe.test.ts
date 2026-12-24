import { describe, expect, it } from 'vitest';
import { copy } from '@/core/copy';
import { routeIssues } from '@/core/npc/npc';
import { PLAYER_RADIUS } from '@/core/player/movement';
import { COUNTER_Z, SIZE, VARIANTS, makeCafe, type CafeId } from './cafe';

const hits = (a: { min: number[]; max: number[] }, b: { min: number[]; max: number[] }): boolean =>
  a.min[0]! < b.max[0]! && a.max[0]! > b.min[0]! && a.min[2]! < b.max[2]! && a.max[2]! > b.min[2]!;

describe.each(['cafe1', 'cafe2'] as CafeId[])('%s layout', (id) => {
  const cafe = makeCafe(id);

  it('has the anchors a floor needs, clear of furniture and inside the room', () => {
    for (const a of cafe.anchors) {
      const [x, , z] = a.position;
      expect(Math.abs(x)).toBeLessThan(SIZE.width / 2);
      expect(Math.abs(z)).toBeLessThan(SIZE.depth / 2);
      const blocked = cafe.colliders.some(
        (b) =>
          x > b.min[0] - PLAYER_RADIUS &&
          x < b.max[0] + PLAYER_RADIUS &&
          z > b.min[2] - PLAYER_RADIUS &&
          z < b.max[2] + PLAYER_RADIUS,
      );
      expect(blocked, a.id).toBe(false);
    }
    expect(cafe.anchors.some((a) => a.id === 'spawn')).toBe(true);
  });

  it('keeps counters, tables, chai point and pantry from overlapping each other', () => {
    const props = cafe.colliders.filter(
      (b) =>
        b.min[0] > -SIZE.width / 2 &&
        b.max[0] < SIZE.width / 2 &&
        b.min[2] > -SIZE.depth / 2 &&
        b.max[2] < SIZE.depth / 2,
    );
    expect(props.length).toBe(VARIANTS[id].counters.length + VARIANTS[id].tables.length + 2);
    for (let i = 0; i < props.length; i++)
      for (let j = i + 1; j < props.length; j++)
        expect(hits(props[i]!, props[j]!), `${i}-${j}`).toBe(false);
  });

  it('has four food counters, a chai point, a dining area and plenty of copy', () => {
    expect(VARIANTS[id].counters).toHaveLength(4);
    for (const c of VARIANTS[id].counters) {
      expect(copy.all(`cafe.${id}.counters.${c.key}.lines`).length).toBeGreaterThan(1);
      expect(copy.all(`cafe.${id}.counters.${c.key}.name`)).toHaveLength(1);
      expect(c.x).toBeGreaterThan(-SIZE.width / 2 + 2);
      expect(c.x).toBeLessThan(SIZE.width / 2 - 2);
    }
    expect(copy.all(`cafe.${id}.chai.lines`).length).toBeGreaterThan(1);
    expect(copy.all(`cafe.${id}.dining.lines`).length).toBeGreaterThan(1);
    expect(COUNTER_Z).toBeLessThan(0);
  });

  it('npcs stand and walk in open ground and have copy', () => {
    for (const n of cafe.npcs) {
      expect(routeIssues(n, cafe.colliders, cafe.map.bounds)).toEqual([]);
      expect(copy.all(`npc.${n.id}.lines`).length).toBeGreaterThan(1);
    }
  });
});
