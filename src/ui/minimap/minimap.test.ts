import { describe, expect, it } from 'vitest';
import { fitMap, headingDegrees, project, wallRect } from './minimap';

describe('minimap maths', () => {
  const fit = fitMap([-10, -5, 10, 5], { width: 200, height: 200 }, 0);
  it('fits the longer side and keeps proportions', () => {
    expect(fit.scale).toBe(10);
    expect(fit.width).toBe(200);
    expect(fit.height).toBe(100);
  });
  it('projects corners to the box edges', () => {
    expect(project(fit, -10, -5)).toEqual([0, 0]);
    expect(project(fit, 10, 5)).toEqual([200, 100]);
    expect(project(fit, 0, 0)).toEqual([100, 50]);
  });
  it('gives walls at least one pixel', () => {
    const r = wallRect(fit, { min: [0, 0, 0], max: [0.01, 1, 0.01] });
    expect(r.w).toBeGreaterThanOrEqual(1);
    expect(r.h).toBeGreaterThanOrEqual(1);
  });
  it('heading: facing +z is 0 degrees, facing +x is -90', () => {
    expect(headingDegrees(0)).toBeCloseTo(0);
    expect(headingDegrees(Math.PI / 2)).toBeCloseTo(-90);
  });
  it('survives degenerate bounds', () => {
    const f = fitMap([0, 0, 0, 0], { width: 100, height: 100 });
    expect(Number.isFinite(f.scale)).toBe(true);
  });
});
