import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const lobby: SceneModule = {
  id: 'G',
  Scene: lazy(() => import('./LobbyScene')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default lobby;
