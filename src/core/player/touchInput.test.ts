import { describe, expect, it } from 'vitest';
import {
  detectTouch,
  getTouch,
  releaseStick,
  setStick,
  stickToControls,
  wantsTouchUi,
} from './touchInput';

describe('touch stick', () => {
  it('ignores the dead zone', () => {
    expect(stickToControls(0.1, -0.1)).toEqual({ turn: -0, forward: false, back: false });
  });
  it('up walks forward, down walks back', () => {
    expect(stickToControls(0, -1).forward).toBe(true);
    expect(stickToControls(0, 1).back).toBe(true);
  });
  it('left turns left (positive), right turns right (negative), in proportion', () => {
    expect(stickToControls(-1, 0).turn).toBeCloseTo(1);
    expect(stickToControls(1, 0).turn).toBeCloseTo(-1);
    expect(Math.abs(stickToControls(0.6, 0).turn)).toBeLessThan(0.6);
  });
  it('clamps wild values', () => {
    expect(stickToControls(9, -9).turn).toBeCloseTo(-1);
  });
  it('release clears everything', () => {
    setStick(-1, -1);
    expect(getTouch().active).toBe(true);
    releaseStick();
    expect(getTouch()).toMatchObject({ active: false, turn: 0, forward: false, back: false });
  });
  it('shows touch UI on coarse pointers or ?touch=1 only', () => {
    expect(wantsTouchUi('', true)).toBe(true);
    expect(wantsTouchUi('?touch=1', false)).toBe(true);
    expect(wantsTouchUi('', false)).toBe(false);
  });
});

describe('detectTouch', () => {
  const base = { coarse: false, noHover: false, touchPoints: 0, width: 1400 };
  it('is off for a plain laptop', () => {
    expect(detectTouch(base)).toBe(false);
    expect(detectTouch({ ...base, touchPoints: 10 })).toBe(false);
  });
  it('is on for phones, tablets and hover-less devices', () => {
    expect(detectTouch({ ...base, coarse: true })).toBe(true);
    expect(detectTouch({ ...base, noHover: true })).toBe(true);
    expect(detectTouch({ ...base, touchPoints: 5, width: 800 })).toBe(true);
  });
});
