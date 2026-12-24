/**
 * Quests, collectibles and the explorer's bingo card. Pure rules: no React, no storage.
 * The journal store feeds these a plain `Journal` and applies what they return.
 */
export type QuestId = 'chai' | 'tiffin' | 'whistle';
export type QuestState = 'new' | 'active' | 'done';
export type ItemId = 'chai' | 'tiffin' | 'whistle';
export type CollectibleId = 'steelGlass' | 'tiffinBox' | 'whistle';

export interface Journal {
  quests: Partial<Record<QuestId, QuestState>>;
  held: ItemId[];
  collectibles: CollectibleId[];
  eggs: string[];
  meals: number;
  trophy: boolean;
}

export const EMPTY_JOURNAL: Journal = {
  quests: {},
  held: [],
  collectibles: [],
  eggs: [],
  meals: 0,
  trophy: false,
};

export interface QuestDef {
  id: QuestId;
  /** NPC who gives the quest. */
  giver: string;
  /** NPC who receives the item (same as giver unless it is a delivery). */
  receiver: string;
  item: ItemId;
  reward: CollectibleId;
}

export const QUESTS: readonly QuestDef[] = [
  { id: 'chai', giver: 'raju', receiver: 'raju', item: 'chai', reward: 'steelGlass' },
  { id: 'tiffin', giver: 'dabbawala', receiver: 'cafeDiner2', item: 'tiffin', reward: 'tiffinBox' },
  { id: 'whistle', giver: 'constable', receiver: 'constable', item: 'whistle', reward: 'whistle' },
];

export const questState = (j: Journal, id: QuestId): QuestState => j.quests[id] ?? 'new';
export const holds = (j: Journal, item: ItemId): boolean => j.held.includes(item);

export type QuestAction = { kind: 'accept'; quest: QuestId } | { kind: 'hand'; quest: QuestId };

/** What the dialog button does when talking to this NPC, if anything. */
export function questAction(npcId: string, j: Journal): QuestAction | undefined {
  for (const q of QUESTS) {
    const s = questState(j, q.id);
    if (q.giver === npcId && s === 'new') return { kind: 'accept', quest: q.id };
    if (q.receiver === npcId && s === 'active' && holds(j, q.item)) {
      return { kind: 'hand', quest: q.id };
    }
  }
  return undefined;
}

/** Copy key suffix for what this NPC says about quests right now (offer, hint, ready), if any. */
export function questTalk(
  npcId: string,
  j: Journal,
): { quest: QuestId; stage: 'offer' | 'hint' | 'ready' } | undefined {
  for (const q of QUESTS) {
    const s = questState(j, q.id);
    if (q.giver === npcId && s === 'new') return { quest: q.id, stage: 'offer' };
    if (q.giver === npcId && s === 'active') {
      return { quest: q.id, stage: q.receiver === npcId && holds(j, q.item) ? 'ready' : 'hint' };
    }
    if (q.receiver === npcId && q.giver !== npcId && s === 'active' && holds(j, q.item)) {
      return { quest: q.id, stage: 'ready' };
    }
  }
  return undefined;
}

export function acceptQuest(j: Journal, id: QuestId): Journal {
  if (questState(j, id) !== 'new') return j;
  return { ...j, quests: { ...j.quests, [id]: 'active' } };
}

export function giveItem(j: Journal, item: ItemId): Journal {
  return holds(j, item) ? j : { ...j, held: [...j.held, item] };
}

/** Hand the item over: quest done, item gone, collectible kept. */
export function completeQuest(j: Journal, id: QuestId): Journal {
  const q = QUESTS.find((x) => x.id === id)!;
  if (questState(j, id) !== 'active' || !holds(j, q.item)) return j;
  return {
    ...j,
    quests: { ...j.quests, [id]: 'done' },
    held: j.held.filter((h) => h !== q.item),
    collectibles: j.collectibles.includes(q.reward)
      ? j.collectibles
      : [...j.collectibles, q.reward],
  };
}

/** The first active quest not yet carrying its item, or carrying it, for the HUD tracker. */
export function trackedQuest(
  j: Journal,
): { quest: QuestId; stage: 'fetch' | 'deliver' } | undefined {
  for (const q of QUESTS) {
    if (questState(j, q.id) !== 'active') continue;
    return { quest: q.id, stage: holds(j, q.item) ? 'deliver' : 'fetch' };
  }
  return undefined;
}

export type OrderResult = { kind: 'pack'; item: ItemId } | { kind: 'eat' };

/** Ordering at a cafeteria counter: packs the item for a matching active quest, else you eat it. */
export function orderResult(counter: string, j: Journal): OrderResult {
  if (counter === 'chai' && questState(j, 'chai') === 'active' && !holds(j, 'chai')) {
    return { kind: 'pack', item: 'chai' };
  }
  if (counter === 'tiffin' && questState(j, 'tiffin') === 'active' && !holds(j, 'tiffin')) {
    return { kind: 'pack', item: 'tiffin' };
  }
  return { kind: 'eat' };
}

/** The whistle only exists on the ground while the constable's quest is on and it is not in hand. */
export const whistleVisible = (j: Journal): boolean =>
  questState(j, 'whistle') === 'active' && !holds(j, 'whistle');

// ---- bingo ----
export const BINGO_COLUMNS = 4;
/** District eggs first, then the six hidden on tower floors. */
export const BINGO_IDS = [
  'sculpture',
  'benchLeft',
  'benchRight',
  'planter',
  'lamp',
  'skywalk',
  'lobby',
  'brunch',
  'thali',
  'trading',
  'chai',
  'roof',
] as const;

export function bingoRows(found: readonly string[]): boolean[] {
  const rows: boolean[] = [];
  for (let i = 0; i < BINGO_IDS.length; i += BINGO_COLUMNS) {
    rows.push(BINGO_IDS.slice(i, i + BINGO_COLUMNS).every((id) => found.includes(id)));
  }
  return rows;
}

export const bingoCount = (found: readonly string[]): number =>
  BINGO_IDS.filter((id) => found.includes(id)).length;
export const bingoComplete = (found: readonly string[]): boolean =>
  bingoCount(found) === BINGO_IDS.length;

/** Cleans whatever was read from storage into a valid journal. */
export function parseJournal(raw: unknown): Journal {
  if (!raw || typeof raw !== 'object') return EMPTY_JOURNAL;
  const o = raw as Record<string, unknown>;
  const strs = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  const quests: Journal['quests'] = {};
  if (o.quests && typeof o.quests === 'object') {
    for (const q of QUESTS) {
      const s = (o.quests as Record<string, unknown>)[q.id];
      if (s === 'active' || s === 'done') quests[q.id] = s;
    }
  }
  const items: ItemId[] = ['chai', 'tiffin', 'whistle'];
  const rewards: CollectibleId[] = ['steelGlass', 'tiffinBox', 'whistle'];
  return {
    quests,
    held: strs(o.held).filter((x): x is ItemId => (items as string[]).includes(x)),
    collectibles: strs(o.collectibles).filter((x): x is CollectibleId =>
      (rewards as string[]).includes(x),
    ),
    eggs: strs(o.eggs).filter((x) => (BINGO_IDS as readonly string[]).includes(x)),
    meals: typeof o.meals === 'number' && o.meals > 0 ? Math.floor(o.meals) : 0,
    trophy: o.trophy === true,
  };
}
