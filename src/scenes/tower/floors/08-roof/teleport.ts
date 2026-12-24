import { useGameStore } from '@/core/store';
import { slotOfMember } from './roofData';

/** Walk the player to a member's plaque, facing it. Does nothing if the member has no slot. */
export function requestTeleportTo(memberId: string): boolean {
  const slot = slotOfMember(memberId);
  if (!slot) return false;
  useGameStore.getState().requestTeleport([slot.stand[0], 0, slot.stand[1]], slot.standYaw);
  return true;
}
