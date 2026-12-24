import type { FloorId, Vec3 } from '@/contracts';

/** The six small things hidden in tower corners (batch bingo). Checked by floorEggs.test.ts. */
export interface FloorEgg {
  id: string;
  floor: FloorId;
  position: Vec3;
}

export const FLOOR_EGGS: FloorEgg[] = [
  { id: 'lobby', floor: 'G', position: [-10.4, 0, 6.4] },
  { id: 'brunch', floor: 'cafe1', position: [12.4, 0, 7.4] },
  { id: 'thali', floor: 'cafe2', position: [-12.4, 0, 7.4] },
  { id: 'trading', floor: '3', position: [-14.4, 0, 8.4] },
  { id: 'chai', floor: '7', position: [10.4, 0, 6.4] },
  { id: 'roof', floor: 'roof', position: [13.4, 0, 9.4] },
];
