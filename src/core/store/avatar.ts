// Slice owner: Workstream B.
import type { StateCreator } from 'zustand';
import type { AvatarConfig } from '@/contracts';

export const DEFAULT_AVATAR: AvatarConfig = {
  body: 0,
  skin: 2,
  hairStyle: 0,
  hairColor: 0,
  outfit: 'shirt',
  lanyard: '#efb65d',
  accessories: { backpack: true, specs: false, tie: false, chai: true },
};

export interface AvatarSlice {
  avatar: AvatarConfig;
  setAvatar: (avatar: AvatarConfig) => void;
}

export const createAvatarSlice: StateCreator<AvatarSlice> = (set) => ({
  avatar: DEFAULT_AVATAR,
  setAvatar: (avatar) => set({ avatar }),
});
