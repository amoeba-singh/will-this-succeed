import { lazy } from 'react';
import type { ActivityModule } from '@/contracts';

// Keep this file light: static data plus a lazy component.
const lounge: ActivityModule = {
  id: 'lounge',
  floor: '7',
  title: 'Chai Lounge',
  Component: lazy(() => import('./LoungeActivity')),
};

export default lounge;
