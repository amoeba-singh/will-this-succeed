import { describe, expect, it } from 'vitest';
import { photoFileName, stripHeight } from './photo';

describe('photo helpers', () => {
  it('names files by local date and time', () => {
    expect(photoFileName(new Date(2026, 10, 5, 9, 4, 3))).toBe('next-station-20261105-090403.png');
  });
  it('strip scales with width but never vanishes', () => {
    expect(stripHeight(100)).toBe(36);
    expect(stripHeight(2000)).toBe(80);
  });
});
