import { describe, expect, it } from 'vitest';
import { formatTapeItem, tapeItems } from './tape';

describe('ticker tape', () => {
  it('is deterministic and bounded', () => {
    expect(tapeItems(1)).toEqual(tapeItems(1));
    for (const item of tapeItems(2, 30)) {
      expect(item.pct).toBeGreaterThanOrEqual(-3);
      expect(item.pct).toBeLessThanOrEqual(3);
      expect(item.price).toBeGreaterThan(0);
    }
  });
  it('formats with direction arrows', () => {
    expect(formatTapeItem({ symbol: 'SIMX', price: 100, pct: 1.5 })).toBe('SIMX 100.00 ▲1.50%');
    expect(formatTapeItem({ symbol: 'CHAI', price: 5, pct: -0.25 })).toBe('CHAI 5.00 ▼0.25%');
  });
});
