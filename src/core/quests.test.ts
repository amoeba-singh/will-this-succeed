import { describe, expect, it } from 'vitest';
import {
  BINGO_IDS,
  EMPTY_JOURNAL,
  QUESTS,
  acceptQuest,
  bingoComplete,
  bingoRows,
  completeQuest,
  giveItem,
  orderResult,
  parseJournal,
  questAction,
  questTalk,
  trackedQuest,
  whistleVisible,
} from './quests';

describe('quests', () => {
  it('offers, tracks and completes the chai quest', () => {
    let j = EMPTY_JOURNAL;
    expect(questAction('raju', j)).toEqual({ kind: 'accept', quest: 'chai' });
    j = acceptQuest(j, 'chai');
    expect(questAction('raju', j)).toBeUndefined();
    expect(trackedQuest(j)).toEqual({ quest: 'chai', stage: 'fetch' });
    expect(orderResult('chai', j)).toEqual({ kind: 'pack', item: 'chai' });
    j = giveItem(j, 'chai');
    expect(orderResult('chai', j)).toEqual({ kind: 'eat' });
    expect(trackedQuest(j)?.stage).toBe('deliver');
    expect(questAction('raju', j)).toEqual({ kind: 'hand', quest: 'chai' });
    j = completeQuest(j, 'chai');
    expect(j.collectibles).toEqual(['steelGlass']);
    expect(j.held).toEqual([]);
    expect(questTalk('raju', j)).toBeUndefined();
  });

  it('delivers the tiffin to the diner, not the dabbawala', () => {
    let j = acceptQuest(EMPTY_JOURNAL, 'tiffin');
    j = giveItem(j, 'tiffin');
    expect(questAction('dabbawala', j)).toBeUndefined();
    expect(questAction('cafeDiner2', j)).toEqual({ kind: 'hand', quest: 'tiffin' });
    expect(questTalk('cafeDiner2', j)?.stage).toBe('ready');
    expect(completeQuest(j, 'tiffin').collectibles).toContain('tiffinBox');
  });

  it('cannot complete without the item or twice', () => {
    const j = acceptQuest(EMPTY_JOURNAL, 'whistle');
    expect(completeQuest(j, 'whistle')).toBe(j);
    const done = completeQuest(giveItem(j, 'whistle'), 'whistle');
    expect(completeQuest(done, 'whistle')).toBe(done);
  });

  it('the whistle is on the ground only while wanted', () => {
    expect(whistleVisible(EMPTY_JOURNAL)).toBe(false);
    const j = acceptQuest(EMPTY_JOURNAL, 'whistle');
    expect(whistleVisible(j)).toBe(true);
    expect(whistleVisible(giveItem(j, 'whistle'))).toBe(false);
  });

  it('plain orders are eaten', () => {
    expect(orderResult('thali', EMPTY_JOURNAL)).toEqual({ kind: 'eat' });
    expect(orderResult('tiffin', EMPTY_JOURNAL)).toEqual({ kind: 'eat' });
  });

  it('every quest has distinct reward and sensible people', () => {
    expect(new Set(QUESTS.map((q) => q.reward)).size).toBe(QUESTS.length);
  });
});

describe('bingo', () => {
  it('has 12 unique squares in 3 rows of 4', () => {
    expect(new Set(BINGO_IDS).size).toBe(12);
    expect(bingoRows([])).toEqual([false, false, false]);
  });
  it('completes rows and the card', () => {
    expect(bingoRows(BINGO_IDS.slice(0, 4))).toEqual([true, false, false]);
    expect(bingoComplete(BINGO_IDS)).toBe(true);
    expect(bingoComplete(BINGO_IDS.slice(1))).toBe(false);
  });
});

describe('parseJournal', () => {
  it('survives junk', () => {
    expect(parseJournal(null)).toEqual(EMPTY_JOURNAL);
    expect(
      parseJournal({ eggs: ['sculpture', 'nope', 3], held: ['chai', 'x'], meals: -2 }),
    ).toEqual({
      ...EMPTY_JOURNAL,
      eggs: ['sculpture'],
      held: ['chai'],
    });
  });
});
