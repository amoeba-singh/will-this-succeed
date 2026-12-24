import { describe, expect, it } from 'vitest';
import type { AABB } from '@/contracts';
import { blocks, clampToBounds, firstHit, moveWithCollision, pushOut, resolve } from './collision';

const wall: AABB = { min: [-5, 0, -0.1], max: [5, 3, 0.1] }; // thin wall along x at z=0
const box: AABB = { min: [0, 0, 0], max: [2, 3, 2] };

describe('collision', () => {
  it('leaves a free circle alone', () => {
    const p: [number, number] = [5, 5];
    expect(pushOut(p, 0.4, box)).toBe(p);
  });

  it('pushes a circle out of a face and a corner', () => {
    const face = pushOut([1, -0.2], 0.4, box);
    expect(face[1]).toBeCloseTo(-0.4);
    expect(face[0]).toBeCloseTo(1);
    const corner = pushOut([-0.1, -0.1], 0.4, box);
    expect(Math.hypot(corner[0] - 0, corner[1] - 0)).toBeCloseTo(0.4);
  });

  it('ejects a centre that ended up inside the box', () => {
    const out = pushOut([1, 0.3], 0.4, box);
    expect(out[1]).toBeCloseTo(-0.4);
  });

  it('ignores boxes the player walks over or under', () => {
    const lowStep: AABB = { min: [0, -1, 0], max: [2, 0.01, 2] };
    const highBeam: AABB = { min: [0, 2.5, 0], max: [2, 3, 2] };
    expect(blocks(lowStep)).toBe(false);
    expect(blocks(highBeam)).toBe(false);
    expect(resolve([1, 1], 0.4, [lowStep, highBeam])).toEqual([1, 1]);
  });

  it('slides along a wall instead of stopping', () => {
    const end = moveWithCollision([0, -2], [1, 3], 0.4, [wall]);
    expect(end[1]).toBeLessThan(0);
    expect(end[0]).toBeGreaterThan(0.5); // kept the sideways part of the move
  });

  it('does not tunnel through a thin wall at run speed', () => {
    for (let x = -4; x <= 4; x += 0.37) {
      const end = moveWithCollision([x, -1], [0, 6], 0.4, [wall]);
      expect(end[1], `x=${x}`).toBeLessThan(0);
    }
  });

  it('settles in a corner between two walls', () => {
    const other: AABB = { min: [-0.1, 0, -5], max: [0.1, 3, 5] };
    const end = moveWithCollision([2, 2], [-6, -6], 0.4, [wall, other]);
    expect(end[0]).toBeGreaterThan(0);
    expect(end[1]).toBeGreaterThan(0);
  });

  it('clamps to bounds', () => {
    expect(clampToBounds([50, -50], [-10, -10, 10, 10], 1)).toEqual([9, -9]);
  });

  it('firstHit finds the wall along a segment, or 1 when clear', () => {
    expect(firstHit([0, 1, -5], [0, 1, 5], [wall])).toBeCloseTo(0.495, 2);
    expect(firstHit([0, 1, 5], [0, 1, 8], [wall])).toBe(1);
    expect(firstHit([0, 5, -5], [0, 5, 5], [wall])).toBe(1); // passes over the wall
  });
});
