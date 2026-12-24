/** Guestbook (C-08): local first. Entries live in this browser only; nothing is uploaded. */
export interface GuestEntry {
  nick: string;
  text: string;
  at: number;
}

export const KEY = 'ns.guestbook.v1';
export const MAX_ENTRIES = 50;
export const MAX_TEXT = 120;
export const MAX_NICK = 24;

export function validate(nick: string, text: string): { nick: string; text: string } | undefined {
  const n = nick.trim().slice(0, MAX_NICK);
  const x = text.trim().replace(/\s+/g, ' ').slice(0, MAX_TEXT);
  if (!n || !x) return undefined;
  return { nick: n, text: x };
}

export function addEntry(
  list: readonly GuestEntry[],
  nick: string,
  text: string,
  at: number,
): GuestEntry[] {
  const v = validate(nick, text);
  if (!v) return [...list];
  return [{ ...v, at }, ...list].slice(0, MAX_ENTRIES);
}

export function loadEntries(storage: Pick<Storage, 'getItem'> | undefined): GuestEntry[] {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is GuestEntry =>
          typeof e === 'object' &&
          e !== null &&
          typeof (e as GuestEntry).nick === 'string' &&
          typeof (e as GuestEntry).text === 'string' &&
          typeof (e as GuestEntry).at === 'number',
      )
      .slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

export function saveEntries(
  storage: Pick<Storage, 'setItem'> | undefined,
  list: readonly GuestEntry[],
): void {
  try {
    storage?.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage can be blocked; the guestbook then lasts only for this visit.
  }
}
