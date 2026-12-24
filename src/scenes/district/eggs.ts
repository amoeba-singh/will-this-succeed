import type { Vec3 } from '@/contracts';

/** Small things to find in the district (A-12). Each shows a funny line when used (E). */
export interface Egg {
  id: string;
  position: Vec3;
  radius: number;
}

export const EGGS: Egg[] = [
  { id: 'sculpture', position: [0, 0, -5.6], radius: 3 },
  { id: 'benchLeft', position: [-6, 0, -15.6], radius: 2.2 },
  { id: 'benchRight', position: [6, 0, -15.6], radius: 2.2 },
  { id: 'planter', position: [-9, 0, -20.4], radius: 2.2 },
  { id: 'lamp', position: [-13, 0, -3], radius: 2 },
  { id: 'skywalk', position: [-20.5, 0, 2.6], radius: 2.4 },
];

/** Where the constable's whistle lies while his quest is on, near the bus stop. */
export const WHISTLE_SPOT: Vec3 = [21.5, 0, 19];
