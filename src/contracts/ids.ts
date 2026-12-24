// Shared contract. TYPES ONLY. Change via Contract Change Request (see PROGRESS.md).
/**
 * A floor's id is its identity (saves, activities, copy). The number shown to players comes from
 * its place in the lift order (see `floorLabel`), so cafeterias can sit between old floors.
 */
export type FloorId = 'G' | 'cafe1' | '1' | '2' | '3' | 'cafe2' | '4' | '5' | '6' | '7' | 'roof';
export type SceneId =
  'landing' | 'stationPicker' | 'avatar' | 'platform' | 'train' | 'district' | 'tower' | 'roof';
/** Metres, Y up, -Z forward. */
export type Vec3 = [number, number, number];
export interface AABB {
  min: Vec3;
  max: Vec3;
}
