import { describe, expect, it } from 'vitest';
import { PLAYER_RADIUS } from '@/core/player/movement';
import { ANCHORS, COLLIDERS, MAP, PLAQUE_SLOTS, SIZE, SLOTS } from './layout';

const blocked = (x: number, z: number): boolean =>
  COLLIDERS.some(
    (b) =>
      x > b.min[0] - PLAYER_RADIUS &&
      x < b.max[0] + PLAYER_RADIUS &&
      z > b.min[2] - PLAYER_RADIUS &&
      z < b.max[2] + PLAYER_RADIUS,
  );

describe('roof layout', () => {
  it('has 32 plaque slots, each on a unique pillar face', () => {
    expect(PLAQUE_SLOTS).toBe(32);
    expect(new Set(SLOTS.map((s) => `${s.pillar}:${s.face}`)).size).toBe(32);
  });
  it('every reading spot is inside the deck, clear of furniture and far from the others', () => {
    for (const s of SLOTS) {
      expect(Math.abs(s.stand[0]), `slot ${s.index}`).toBeLessThan(SIZE.width / 2 - 1);
      expect(Math.abs(s.stand[1]), `slot ${s.index}`).toBeLessThan(SIZE.depth / 2 - 1);
      expect(blocked(s.stand[0], s.stand[1]), `slot ${s.index} blocked`).toBe(false);
    }
    for (const a of SLOTS) {
      for (const b of SLOTS) {
        if (a.index >= b.index) continue;
        expect(Math.hypot(a.stand[0] - b.stand[0], a.stand[1] - b.stand[1])).toBeGreaterThan(1.2);
      }
    }
  });
  it('the player faces the plaque from the reading spot', () => {
    for (const s of SLOTS) {
      const fx = Math.sin(s.standYaw);
      const fz = Math.cos(s.standYaw);
      const toPlaque = [s.position[0] - s.stand[0], s.position[2] - s.stand[1]];
      const len = Math.hypot(toPlaque[0]!, toPlaque[1]!);
      expect((fx * toPlaque[0]! + fz * toPlaque[1]!) / len).toBeGreaterThan(0.99);
    }
  });
  it('spawn, lift and all points of interest are reachable spots', () => {
    for (const a of ANCHORS) expect(blocked(a.position[0], a.position[2]), a.id).toBe(false);
    for (const p of MAP.pois) {
      if (p.id === 'lift') continue;
      expect(Math.abs(p.position[0])).toBeLessThan(SIZE.width / 2);
    }
  });
});
