import { describe, expect, it } from 'vitest';
import { isLikelyMobile } from './mobile';

describe('isLikelyMobile', () => {
  it('flags phones and touch tablets', () => {
    expect(isLikelyMobile({ width: 390, coarsePointer: true })).toBe(true);
    expect(isLikelyMobile({ width: 500, coarsePointer: false })).toBe(true);
    expect(isLikelyMobile({ width: 820, coarsePointer: true })).toBe(true);
  });
  it('leaves laptops and desktops alone', () => {
    expect(isLikelyMobile({ width: 1366, coarsePointer: false })).toBe(false);
    expect(isLikelyMobile({ width: 1280, coarsePointer: true })).toBe(false);
    expect(isLikelyMobile({ width: 900, coarsePointer: false })).toBe(false);
  });
});
