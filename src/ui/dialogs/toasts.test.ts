import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearToasts, dismissToast, getToasts, toast } from './toasts';

afterEach(() => {
  clearToasts();
  vi.useRealTimers();
});

describe('toasts', () => {
  it('queues, caps at three, and dismisses', () => {
    const ids = [toast('a'), toast('b'), toast('c'), toast('d')];
    expect(getToasts().map((t) => t.text)).toEqual(['b', 'c', 'd']);
    dismissToast(ids[1]!);
    expect(getToasts().map((t) => t.text)).toEqual(['c', 'd']);
    dismissToast(9999);
    expect(getToasts()).toHaveLength(2);
  });

  it('auto-dismisses after a while', () => {
    vi.useFakeTimers();
    toast('bye');
    expect(getToasts()).toHaveLength(1);
    vi.advanceTimersByTime(5000);
    expect(getToasts()).toHaveLength(0);
  });
});
