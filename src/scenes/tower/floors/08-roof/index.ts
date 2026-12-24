import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const roof: SceneModule = {
  id: 'roof',
  Scene: lazy(() => import('./RoofScene')),
  Overlay: lazy(() => import('./RoofOverlay')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default roof;
