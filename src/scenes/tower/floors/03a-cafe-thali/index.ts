import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { makeCafe } from '../cafe-shared/cafe';

// Keep this file light: static data plus lazy components.
const cafe = makeCafe('cafe2');
const cafe2Floor: SceneModule = {
  id: 'cafe2',
  Scene: lazy(() => import('./Scene')),
  anchors: cafe.anchors,
  colliders: cafe.colliders,
  map: cafe.map,
};

export default cafe2Floor;
