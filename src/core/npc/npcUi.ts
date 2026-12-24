import { useSyncExternalStore } from 'react';
import { copy, t } from '../copy';
import { npcLinesKey } from '../rain';
import { getJournal } from '../journal';
import { questTalk } from '../quests';
import { useGameStore } from '../store';

/** Who the player is talking to, and the line on screen. Plain module state, like the lift panel. */
export interface Talk {
  id: string;
  name: string;
  role: string;
  line: string;
}

let talk: Talk | undefined;
const listeners = new Set<() => void>();
const set = (next: Talk | undefined) => {
  talk = next;
  listeners.forEach((l) => l());
};

const linesKey = (id: string): string => {
  const { raining, activeEvent } = useGameStore.getState();
  return npcLinesKey(id, raining, copy.has, activeEvent === 'festival');
};

/** Quest-aware opening line: an offer, a hint or thanks, else the usual chatter. */
function openingKey(id: string): string {
  const q = questTalk(id, getJournal());
  return q ? `quests.${q.quest}.${q.stage}` : linesKey(id);
}

export const startTalk = (id: string): void =>
  set({
    id,
    name: t(`npc.${id}.name`),
    role: t(`npc.${id}.role`),
    line: t(openingKey(id)),
  });

/** Replace the line on screen (after a quest step). */
export function setLine(line: string): void {
  if (talk) set({ ...talk, line });
}

/** Another line from the same NPC; avoids repeating the one on screen when there are options. */
export function nextLine(): void {
  if (!talk) return;
  const key = linesKey(talk.id);
  let line = t(key);
  for (let i = 0; i < 5 && line === talk.line; i++) line = t(key);
  set({ ...talk, line });
}

export const endTalk = (): void => set(undefined);
export const getTalk = (): Talk | undefined => talk;
export const isTalkingTo = (id: string): boolean => talk?.id === id;

export function useTalk(): Talk | undefined {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getTalk,
    getTalk,
  );
}
