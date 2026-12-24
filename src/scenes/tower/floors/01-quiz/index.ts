import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const quizArena: SceneModule = {
  id: '1',
  Scene: lazy(() => import('./QuizArenaScene')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default quizArena;
