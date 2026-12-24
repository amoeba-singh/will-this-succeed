import type { AvatarConfig } from '@/contracts';
import { DEFAULT_AVATAR } from '../store/avatar';

type Look = Partial<Omit<AvatarConfig, 'accessories'>> & {
  accessories?: Partial<AvatarConfig['accessories']>;
};

/** A look for an NPC: the default avatar with overrides, and no accessories unless asked for. */
export function look({ accessories, ...rest }: Look): AvatarConfig {
  return {
    ...DEFAULT_AVATAR,
    ...rest,
    accessories: { backpack: false, specs: false, tie: false, chai: false, ...accessories },
  };
}
