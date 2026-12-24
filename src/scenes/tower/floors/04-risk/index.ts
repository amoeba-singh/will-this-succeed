import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const riskLab: SceneModule = {
  id: '4',
  Scene: lazy(() => import('./RiskLabScene')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default riskLab;
