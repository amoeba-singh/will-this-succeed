import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const chaosFloor: SceneModule = {
  id: '5',
  Scene: lazy(() => import('./ChaosFloorScene')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default chaosFloor;
