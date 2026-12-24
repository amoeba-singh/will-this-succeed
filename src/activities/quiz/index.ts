import { lazy } from 'react';
import type { ActivityModule } from '@/contracts';

// Keep this file light: static data plus a lazy component.
const quiz: ActivityModule = {
  id: 'quiz',
  floor: '1',
  title: 'Quiz Arena',
  Component: lazy(() => import('./QuizActivity')),
};

export default quiz;
