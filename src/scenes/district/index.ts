import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const district: SceneModule = {
  id: 'district',
  Scene: lazy(() => import('./DistrictScene')),
  Overlay: lazy(() => import('./DistrictOverlay')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default district;
