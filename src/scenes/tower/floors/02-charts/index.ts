import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const chartAcademy: SceneModule = {
  id: '2',
  Scene: lazy(() => import('./ChartAcademyScene')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default chartAcademy;
