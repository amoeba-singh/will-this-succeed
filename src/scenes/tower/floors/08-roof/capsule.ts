/** Time capsule (D-10): one note per visitor, saved on this device, opens on 1 January 2031. */
export interface CapsuleNote {
  text: string;
  sealedAt: number;
}

export const KEY = 'ns.capsule.v1';
export const MAX_NOTE = 600;
/** Local midnight on 1 Jan 2031. */
export const OPEN_ON = new Date(2031, 0, 1).getTime();
const DAY = 24 * 60 * 60 * 1000;

export const clean = (text: string): string =>
  text.trim().replace(/\r\n/g, '\n').slice(0, MAX_NOTE);

export const canOpen = (now: number): boolean => now >= OPEN_ON;

export const daysUntilOpen = (now: number): number => Math.max(0, Math.ceil((OPEN_ON - now) / DAY));

export function seal(text: string, now: number): CapsuleNote | undefined {
  const t = clean(text);
  return t ? { text: t, sealedAt: now } : undefined;
}

export function loadNote(storage: Pick<Storage, 'getItem'> | undefined): CapsuleNote | undefined {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return undefined;
    const p = JSON.parse(raw) as Partial<CapsuleNote>;
    if (typeof p.text !== 'string' || typeof p.sealedAt !== 'number') return undefined;
    const text = clean(p.text);
    return text ? { text, sealedAt: p.sealedAt } : undefined;
  } catch {
    return undefined;
  }
}

export function saveNote(storage: Pick<Storage, 'setItem'> | undefined, note: CapsuleNote): void {
  try {
    storage?.setItem(KEY, JSON.stringify(note));
  } catch {
    // Storage can be blocked; the note then lasts only for this visit.
  }
}

/** Plain-text export so people can keep their own copy. */
export function toText(note: CapsuleNote, header: string): string {
  const when = new Date(note.sealedAt).toISOString().slice(0, 10);
  return `${header}\nSealed on ${when}. Opens on 2031-01-01.\n\n${note.text}\n`;
}
