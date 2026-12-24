import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const chaiLounge: SceneModule = {
  id: '7',
  Scene: lazy(() => import('./ChaiLoungeScene')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default chaiLounge;
