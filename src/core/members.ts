import type { BatchMember } from '@/contracts';
import real from '@/data/members.json';
import placeholders from '@/data/membersPlaceholder.json';

/**
 * Batch member data with consent gating (C-08, reused by the roof). Every field is shown only when
 * the matching consent flag is true. Placeholder members stand in until real, consented data exists.
 */
export function loadMembers(
  source: readonly BatchMember[] = real as BatchMember[],
  fallback: readonly BatchMember[] = placeholders as BatchMember[],
): BatchMember[] {
  return source.length > 0 ? [...source] : [...fallback];
}

/** Null when the member has not consented to their name being shown. */
export function shownName(m: BatchMember): string | null {
  if (!m.consent.name) return null;
  return m.nickname?.trim() || m.name;
}

export function shownQuote(m: BatchMember): string | null {
  return m.consent.quote && m.favouriteMemory ? m.favouriteMemory : null;
}

export function shownOneLiner(m: BatchMember): string | null {
  return m.consent.quote && m.oneLiner ? m.oneLiner : null;
}

export function shownPhoto(m: BatchMember): string | null {
  return m.consent.photo && m.photo ? m.photo : null;
}

/** "Private" is shown in place of a name the member has not agreed to share. */
export const PRIVATE_LABEL = 'Private';

export function initialsOf(m: BatchMember): string {
  const name = shownName(m);
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]![0] ?? '?';
  const last = parts.length > 1 ? (parts[parts.length - 1]![0] ?? '') : '';
  // Numbered placeholders ("Member 07") read better as "M7".
  const digits = /^\d+$/.test(parts[parts.length - 1]!)
    ? String(Number(parts[parts.length - 1]))
    : last;
  return (first + digits).toUpperCase();
}

/** Group members by desk (pod), keeping the order members first appear in. */
export function groupByDesk(members: readonly BatchMember[]): Map<string, BatchMember[]> {
  const groups = new Map<string, BatchMember[]>();
  for (const m of members) {
    const list = groups.get(m.desk) ?? [];
    list.push(m);
    groups.set(m.desk, list);
  }
  return groups;
}

/** Members who have an award to show. The award text is part of the quote consent. */
export function awardedMembers(members: readonly BatchMember[]): BatchMember[] {
  return members.filter((m) => m.award && m.consent.quote);
}
