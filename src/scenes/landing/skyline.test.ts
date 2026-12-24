import { describe, expect, it } from 'vitest';
import { TOWER, leftFalloff, makeSkyline, overlaps, seededRandom } from './skyline';

describe('seededRandom', () => {
  it('is deterministic per seed and differs between seeds', () => {
    const a = seededRandom(1);
    const b = seededRandom(1);
    const c = seededRandom(2);
    const seqA = [a(), a(), a()];
    expect(seqA).toEqual([b(), b(), b()]);
    expect(seqA).not.toEqual([c(), c(), c()]);
  });

  it('stays inside [0, 1)', () => {
    const r = seededRandom(99);
    for (let i = 0; i < 2000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('makeSkyline', () => {
  const skyline = makeSkyline(7);

  it('is identical on every call with the same seed', () => {
    expect(makeSkyline(7)).toEqual(skyline);
    expect(makeSkyline(8)).not.toEqual(skyline);
  });

  it('contains exactly one tower and it is the tallest thing by a clear margin', () => {
    const towers = skyline.filter((b) => b.tower);
    expect(towers).toHaveLength(1);
    expect(towers[0]).toMatchObject({ x: TOWER.x, z: TOWER.z, h: TOWER.h });
    const tallestOther = Math.max(...skyline.filter((b) => !b.tower).map((b) => b.h));
    expect(TOWER.h).toBeGreaterThan(tallestOther + 0.5);
  });

  it('has a believable number of buildings', () => {
    expect(skyline.length).toBeGreaterThan(25);
    expect(skyline.length).toBeLessThan(120);
  });

  it('never overlaps two buildings on the ground', () => {
    for (let i = 0; i < skyline.length; i++) {
      for (let j = i + 1; j < skyline.length; j++) {
        expect(overlaps(skyline[i]!, skyline[j]!), `${i} vs ${j}`).toBe(false);
      }
    }
  });

  it('keeps every dimension positive and offsets within 0..1', () => {
    for (const b of skyline) {
      expect(b.w).toBeGreaterThan(0);
      expect(b.d).toBeGreaterThan(0);
      expect(b.h).toBeGreaterThan(0);
      expect(b.uOffset).toBeGreaterThanOrEqual(0);
      expect(b.uOffset).toBeLessThan(1);
      expect(b.vOffset).toBeGreaterThanOrEqual(0);
      expect(b.vOffset).toBeLessThan(1);
    }
  });

  it('slopes down toward the left so text has calm sky behind it', () => {
    const avg = (list: { h: number }[]) => list.reduce((s, b) => s + b.h, 0) / list.length;
    const left = skyline.filter((b) => !b.tower && b.x < -20);
    const right = skyline.filter((b) => !b.tower && b.x > 15);
    expect(left.length).toBeGreaterThan(5);
    expect(right.length).toBeGreaterThan(5);
    expect(avg(left)).toBeLessThan(avg(right) * 0.65);
  });

  it('leftFalloff is 0.3 at the far left, 1 near the tower and never decreases going right', () => {
    expect(leftFalloff(-100)).toBeCloseTo(0.3, 6);
    expect(leftFalloff(20)).toBeCloseTo(1, 6);
    let prev = 0;
    for (let x = -60; x <= 40; x += 2) {
      const v = leftFalloff(x);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });

  it('leaves clear sky around the tower in the rows behind and beside it', () => {
    const neighbours = skyline.filter((b) => !b.tower && b.z < -12 && Math.abs(b.x - TOWER.x) < 5);
    expect(neighbours).toEqual([]);
  });
});
