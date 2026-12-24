import { describe, expect, it } from 'vitest';
import { SKY_DAY, SKY_NIGHT, SKY_TWILIGHT, glowFactor, skyRgbAt } from './sky';

describe('skyRgbAt', () => {
  it('is the pure night colour in deep night and the pure day colour at midday', () => {
    skyRgbAt(2).forEach((v, i) => expect(v).toBeCloseTo(SKY_NIGHT[i]!, 6));
    skyRgbAt(12).forEach((v, i) => expect(v).toBeCloseTo(SKY_DAY[i]!, 6));
  });

  it('warms toward the twilight colour at the middle of dusk and dawn', () => {
    const dusk = skyRgbAt(18.5);
    const plainMid = SKY_DAY.map((d, i) => (d + SKY_NIGHT[i]!) / 2);
    // more red and less blue than a plain day/night average
    expect(dusk[0]).toBeGreaterThan(plainMid[0]!);
    expect(dusk[2]).toBeLessThan(plainMid[2]!);
    const dawn = skyRgbAt(6);
    expect(dawn[0]).toBeGreaterThan(SKY_DAY[0]! - 0.2);
    expect(SKY_TWILIGHT[0]).toBeGreaterThan(SKY_TWILIGHT[2]!);
  });

  it('writes into the supplied array and returns it (no allocation)', () => {
    const out: [number, number, number] = [9, 9, 9];
    expect(skyRgbAt(12, out)).toBe(out);
    expect(out[0]).not.toBe(9);
  });

  it('keeps every channel inside 0..1 across the whole day and has no jump at midnight', () => {
    for (let h = 0; h <= 24; h += 0.1) {
      skyRgbAt(h).forEach((v) => {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      });
    }
    const a = skyRgbAt(23.999);
    const b = skyRgbAt(0.001);
    a.forEach((v, i) => expect(Math.abs(v - b[i]!)).toBeLessThan(1e-3));
  });
});

describe('glowFactor', () => {
  it('is 0 by day and 1 at night', () => {
    expect(glowFactor(12)).toBe(0);
    expect(glowFactor(23)).toBe(1);
  });
});

import { moonState, sunColorAt, sunState } from './sky';

describe('sun and moon', () => {
  it('sun is up at noon, down at midnight, on the horizon at 6 and 18', () => {
    expect(sunState(12).elevation).toBeCloseTo(1, 6);
    expect(sunState(0).elevation).toBeCloseTo(-1, 6);
    expect(sunState(6).elevation).toBeCloseTo(0, 6);
    expect(sunState(18).elevation).toBeCloseTo(0, 6);
  });

  it('moon is opposite the sun', () => {
    for (const h of [0, 3, 9, 15, 21]) {
      expect(moonState(h).elevation).toBeCloseTo(-sunState(h).elevation, 9);
    }
    expect(moonState(0).position[1]).toBeGreaterThan(0);
  });

  it('sun light is warmer low than high', () => {
    const low = sunColorAt(0.05);
    const high = sunColorAt(1);
    expect(low[2]).toBeLessThan(high[2]);
    expect(low[0]).toBe(1);
  });
});
