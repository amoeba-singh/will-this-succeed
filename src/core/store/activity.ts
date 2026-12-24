// Slice owner: Workstream C. Activity-local state only; shared results go through ActivityResult.
import type { StateCreator } from 'zustand';

export interface ActivitySlice {
  /** id of the ActivityModule currently open as an overlay, if any. */
  activeActivity: string | undefined;
  fnoWallet: number;
  nickname: string | undefined;
  openActivity: (id: string | undefined) => void;
  setFnoWallet: (amount: number) => void;
  setNickname: (nickname: string | undefined) => void;
}

export const STARTING_WALLET = 100_000;

export const createActivitySlice: StateCreator<ActivitySlice> = (set) => ({
  activeActivity: undefined,
  fnoWallet: STARTING_WALLET,
  nickname: undefined,
  openActivity: (activeActivity) => set({ activeActivity }),
  setFnoWallet: (fnoWallet) => set({ fnoWallet: Math.max(0, fnoWallet) }),
  setNickname: (nickname) => set({ nickname }),
});
