// Slice owner: Workstream D. D-04 builds the UI and wiring on top of this.
import type { StateCreator } from 'zustand';
import type { FloorId } from '@/contracts';

export interface PassportSlice {
  stamps: FloorId[];
  /** Returns true if the stamp is new. */
  addStamp: (floor: FloorId) => boolean;
  setStamps: (stamps: FloorId[]) => void;
}

export const createPassportSlice: StateCreator<PassportSlice, [], [], PassportSlice> = (
  set,
  get,
) => ({
  stamps: [],
  addStamp: (floor) => {
    if (get().stamps.includes(floor)) return false;
    set({ stamps: [...get().stamps, floor] });
    return true;
  },
  setStamps: (stamps) => set({ stamps: [...new Set(stamps)] }),
});
