import { describe, expect, it } from 'vitest';
import { useGameStore } from './index';

describe('store slices', () => {
  it('wraps the world clock into 0 to 24', () => {
    const { setTimeOfDay } = useGameStore.getState();
    setTimeOfDay(25.5);
    expect(useGameStore.getState().timeOfDay).toBeCloseTo(1.5);
    setTimeOfDay(-2);
    expect(useGameStore.getState().timeOfDay).toBeCloseTo(22);
  });

  it('ignores duplicate passport stamps', () => {
    useGameStore.getState().setStamps([]);
    expect(useGameStore.getState().addStamp('1')).toBe(true);
    expect(useGameStore.getState().addStamp('1')).toBe(false);
    expect(useGameStore.getState().stamps).toEqual(['1']);
  });

  it('never lets the F&O wallet go negative', () => {
    useGameStore.getState().setFnoWallet(-50);
    expect(useGameStore.getState().fnoWallet).toBe(0);
  });

  it('teleport requests get a fresh id each time, even to the same spot', () => {
    const { requestTeleport } = useGameStore.getState();
    requestTeleport([1, 0, 2], 0);
    const first = useGameStore.getState().teleport!;
    requestTeleport([1, 0, 2], 0);
    const second = useGameStore.getState().teleport!;
    expect(second.id).toBe(first.id + 1);
    expect(second.position).toEqual([1, 0, 2]);
  });
});
