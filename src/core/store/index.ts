import { create } from 'zustand';
import { createActivitySlice, type ActivitySlice } from './activity';
import { createAvatarSlice, type AvatarSlice } from './avatar';
import { createJourneySlice, type JourneySlice } from './journey';
import { createPassportSlice, type PassportSlice } from './passport';
import { createPlayerSlice, type PlayerSlice } from './player';
import { createUiSlice, type UiSlice } from './ui';
import { createWorldSlice, type WorldSlice } from './world';

/**
 * One store, many slices. Each slice lives in its own file and has one owner (see PROJECT_HANDOFF
 * section 6): world, player = A · avatar, journey = B · activity = C · passport, ui = D.
 * Read any slice. Write only your own, through its actions.
 */
export type GameState = WorldSlice &
  PlayerSlice &
  AvatarSlice &
  JourneySlice &
  PassportSlice &
  ActivitySlice &
  UiSlice;

export const useGameStore = create<GameState>()((...a) => ({
  ...createWorldSlice(...a),
  ...createPlayerSlice(...a),
  ...createAvatarSlice(...a),
  ...createJourneySlice(...a),
  ...createPassportSlice(...a),
  ...createActivitySlice(...a),
  ...createUiSlice(...a),
}));

export type {
  WorldSlice,
  PlayerSlice,
  AvatarSlice,
  JourneySlice,
  PassportSlice,
  ActivitySlice,
  UiSlice,
};
