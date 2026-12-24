import { describe, expect, it } from 'vitest';
import { advanceRide, getRideStatus, startRide } from './rideClock';

describe('rideClock', () => {
  it('runs to completion and clamps big ticks', () => {
    startRide(2, 3);
    expect(getRideStatus().progress).toBe(0);
    advanceRide(10); // clamped to 0.25 s
    expect(getRideStatus().progress).toBeLessThan(0.2);
    for (let i = 0; i < 20; i++) advanceRide(0.25);
    expect(getRideStatus().done).toBe(true);
    expect(advanceRide(1).done).toBe(true);
  });
});
