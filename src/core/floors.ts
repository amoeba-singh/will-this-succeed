import type { FloorId } from '@/contracts';

/**
 * Display and lift order, bottom to top: ten floors and the terrace. Adding a floor needs a
 * contract change (FloorId). Ids never change, so saved stamps keep working when floors move.
 */
export const FLOOR_ORDER: readonly FloorId[] = [
  'G',
  'cafe1',
  '1',
  '2',
  '3',
  'cafe2',
  '4',
  '5',
  '6',
  '7',
  'roof',
];

export function isFloorId(value: unknown): value is FloorId {
  return typeof value === 'string' && (FLOOR_ORDER as readonly string[]).includes(value);
}

/** The number or letter a player sees for a floor: G, 1 to 9 by position, R for the terrace. */
export function floorLabel(id: FloorId): string {
  if (id === 'G') return 'G';
  if (id === 'roof') return 'R';
  return String(FLOOR_ORDER.indexOf(id));
}
