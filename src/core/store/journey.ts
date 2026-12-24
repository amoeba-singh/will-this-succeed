// Slice owner: Workstream B.
import type { StateCreator } from 'zustand';

export interface JourneySlice {
  homeStation: string | undefined;
  /** True once the visitor has completed the train ride once (enables "Skip commute"). */
  commuteSeen: boolean;
  /** From ?from=<name> invite links. */
  invitedBy: string | undefined;
  setHomeStation: (stationId: string | undefined) => void;
  setCommuteSeen: (seen: boolean) => void;
  setInvitedBy: (name: string | undefined) => void;
}

export const createJourneySlice: StateCreator<JourneySlice> = (set) => ({
  homeStation: undefined,
  commuteSeen: false,
  invitedBy: undefined,
  setHomeStation: (homeStation) => set({ homeStation }),
  setCommuteSeen: (commuteSeen) => set({ commuteSeen }),
  setInvitedBy: (invitedBy) => set({ invitedBy }),
});
