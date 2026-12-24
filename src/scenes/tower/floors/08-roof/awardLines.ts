import type { BatchMember } from '@/contracts';
import { awardedMembers, shownName } from '@/core/members';

/** "Award: Name" lines for the awards wall; private members appear under the private label. */
export function awardLines(members: readonly BatchMember[], privateLabel: string): string[] {
  return awardedMembers(members).map((m) => `${m.award}: ${shownName(m) ?? privateLabel}`);
}
