// Slice owner: Workstream D.
import type { StateCreator } from 'zustand';
import type { Interactable, PlayerSave } from '@/contracts';

export type Quality = PlayerSave['settings']['quality'];

export interface UiSlice {
  quality: Quality;
  helpOpen: boolean;
  photoMode: boolean;
  passportOpen: boolean;
  /** Nearest interactable in range, published by Workstream A (A-06), shown by the E prompt. */
  prompt: Pick<Interactable, 'id' | 'verb' | 'label'> | undefined;
  setQuality: (quality: Quality) => void;
  setHelpOpen: (open: boolean) => void;
  setPhotoMode: (on: boolean) => void;
  setPassportOpen: (open: boolean) => void;
  setPrompt: (prompt: UiSlice['prompt']) => void;
}

export const createUiSlice: StateCreator<UiSlice> = (set) => ({
  quality: 'med',
  helpOpen: false,
  photoMode: false,
  passportOpen: false,
  prompt: undefined,
  setQuality: (quality) => set({ quality }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setPhotoMode: (photoMode) => set({ photoMode }),
  setPassportOpen: (passportOpen) => set({ passportOpen }),
  setPrompt: (prompt) => set({ prompt }),
});
