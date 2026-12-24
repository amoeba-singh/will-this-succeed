import { lazy } from 'react';
import type { ActivityModule } from '@/contracts';

// Keep this file light: static data plus a lazy component.
const fno: ActivityModule = {
  id: 'fno',
  floor: '3',
  title: 'Mock F&O Desk',
  Component: lazy(() => import('./FnoActivity')),
};

export default fno;
