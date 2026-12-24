import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const historyGallery: SceneModule = {
  id: '6',
  Scene: lazy(() => import('./HistoryGalleryScene')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default historyGallery;
