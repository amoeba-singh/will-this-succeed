import type { BatchMember } from '@/contracts';
import { groupByDesk, loadMembers } from '@/core/members';
import { PLAQUE_SLOTS, plaqueSlot, type PlaqueSlot } from './layout';

/**
 * The roof's view of the batch: members in plaque order (grouped by desk so a pod shares a
 * pillar), plus helpers to find a member's plaque.
 */
export function orderMembers(members: readonly BatchMember[]): BatchMember[] {
  return [...groupByDesk(members).values()].flat();
}

export const roofMembers: BatchMember[] = orderMembers(loadMembers());

export function memberById(
  id: string,
  list: readonly BatchMember[] = roofMembers,
): BatchMember | undefined {
  return list.find((m) => m.id === id);
}

/** The plaque for a member, or undefined if the batch is larger than the number of slots. */
export function slotOfMember(
  id: string,
  list: readonly BatchMember[] = roofMembers,
): PlaqueSlot | undefined {
  const i = list.findIndex((m) => m.id === id);
  return i >= 0 && i < PLAQUE_SLOTS ? plaqueSlot(i) : undefined;
}
