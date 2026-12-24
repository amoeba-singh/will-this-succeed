import { beforeEach, describe, expect, it } from 'vitest';
import { useGameStore } from '@/core/store';
import { closeAll, closePanel, getRoofState, openCard, openPanel } from './roofUi';

describe('roof ui state', () => {
  beforeEach(() => {
    closeAll();
    useGameStore.getState().setControlsEnabled(true);
  });
  it('opening a panel freezes movement and closing restores it', () => {
    openPanel('awards');
    expect(getRoofState().panel).toBe('awards');
    expect(useGameStore.getState().controlsEnabled).toBe(false);
    closePanel();
    expect(getRoofState().panel).toBe('none');
    expect(useGameStore.getState().controlsEnabled).toBe(true);
  });
  it('a card opened from the constellation returns to it, then closes', () => {
    openPanel('constellation');
    openCard('p3', 'constellation');
    expect(getRoofState()).toMatchObject({ panel: 'card', memberId: 'p3' });
    closePanel();
    expect(getRoofState().panel).toBe('constellation');
    expect(useGameStore.getState().controlsEnabled).toBe(false);
    closePanel();
    expect(getRoofState().panel).toBe('none');
    expect(useGameStore.getState().controlsEnabled).toBe(true);
  });
  it('a card opened with no origin closes straight away', () => {
    openCard('p1');
    closePanel();
    expect(getRoofState().panel).toBe('none');
  });
  it('the finale can be replayed: each open bumps the run counter', () => {
    openPanel('finale');
    const first = getRoofState().finaleRun;
    closePanel();
    openPanel('finale');
    expect(getRoofState().finaleRun).toBe(first + 1);
  });
});
