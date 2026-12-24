// Shared contract. TYPES ONLY. All cross-system signalling goes through the bus in src/core/events.ts.
import type { FloorId, SceneId } from './ids';

export type GameEvent =
  | { type: 'train.arrived'; station: string }
  | { type: 'scene.entered'; scene: SceneId }
  | { type: 'floor.entered'; floor: FloorId }
  | { type: 'passport.stamped'; floor: FloorId }
  | { type: 'quiz.correct' }
  | { type: 'quiz.wrong' }
  | { type: 'trade.opened'; side: 'up' | 'down' }
  | { type: 'trade.closed'; pnl: number }
  | { type: 'bell.rung' }
  | { type: 'emote.played'; emote: 1 | 2 | 3 | 4 }
  | { type: 'photo.taken' };
