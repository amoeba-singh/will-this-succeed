import { beforeEach, describe, expect, it } from 'vitest';
import { on, resetEventBus } from '@/core/events';
import { useGameStore } from '@/core/store';
import { clearToasts, getToasts } from '@/ui/dialogs/toasts';
import { STAMP_FLOORS, awardStamp, roofUnlocked, stampProgress } from './passport';

beforeEach(() => {
  useGameStore.getState().setStamps([]);
  resetEventBus();
  clearToasts();
});

describe('passport', () => {
  it('awards a stamp once, emits one event, shows one toast', () => {
    let events = 0;
    on('passport.stamped', () => events++);
    expect(awardStamp('1')).toBe(true);
    expect(awardStamp('1')).toBe(false);
    expect(events).toBe(1);
    expect(getToasts()).toHaveLength(1);
    expect(useGameStore.getState().stamps).toEqual(['1']);
  });

  it('the roof gives no stamp', () => {
    expect(awardStamp('roof')).toBe(false);
    expect(useGameStore.getState().stamps).toEqual([]);
  });

  it('progress and completion', () => {
    expect(stampProgress([]).complete).toBe(false);
    for (const f of STAMP_FLOORS) awardStamp(f);
    const p = stampProgress(useGameStore.getState().stamps);
    expect(p).toEqual({ have: 8, total: 8, complete: true });
    // completing shows the "all stamps" toast too (capped queue keeps the last three)
    expect(getToasts().some((x) => x.text.includes('Roof'))).toBe(true);
  });

  it('roof unlocks only with every stamp', () => {
    expect(roofUnlocked([])).toBe(false);
    expect(roofUnlocked(STAMP_FLOORS.slice(1))).toBe(false);
    expect(roofUnlocked([...STAMP_FLOORS])).toBe(true);
  });
});
