/** Rain (A-13), pure part. Drops live in a box that follows the camera. */
export const BOX = { w: 36, h: 18, d: 36 } as const;
export const DROPS = 700;
export const FALL_SPEED = 24;
export const STREAK = 0.7;

/** x, y, z per drop, spread through the box. */
export function seedDrops(count: number, rand: () => number): Float32Array {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    a[i * 3] = (rand() - 0.5) * BOX.w;
    a[i * 3 + 1] = rand() * BOX.h;
    a[i * 3 + 2] = (rand() - 0.5) * BOX.d;
  }
  return a;
}

/** Move drops down; a drop that reaches the ground re-enters at the top. Mutates `drops`. */
export function stepDrops(drops: Float32Array, dt: number): void {
  for (let i = 1; i < drops.length; i += 3) {
    let y = drops[i]! - FALL_SPEED * dt;
    while (y < 0) y += BOX.h;
    drops[i] = y;
  }
}

/** Two vertices per drop (head and tail), leaning slightly with the wind. Writes into `out`. */
export function toSegments(drops: Float32Array, out: Float32Array, slant = 0.12): void {
  for (let i = 0; i < drops.length / 3; i++) {
    const x = drops[i * 3]!;
    const y = drops[i * 3 + 1]!;
    const z = drops[i * 3 + 2]!;
    out.set([x, y, z, x + slant * STREAK, y + STREAK, z], i * 6);
  }
}

/** How strongly the monsoon grips the world, eased toward 1 when raining and 0 when dry. */
export function easeWet(wet: number, raining: boolean, dt: number, seconds = 1.5): number {
  const target = raining ? 1 : 0;
  const step = dt / seconds;
  return wet < target ? Math.min(target, wet + step) : Math.max(target, wet - step);
}

/** Fog gets closer in the monsoon: 55% of the dry distances at full wet. */
export function wetFog(near: number, far: number, wet: number): [number, number] {
  const k = 1 - 0.45 * wet;
  return [near * k, far * k];
}

/** Direct light is softened by up to 45% under rain clouds. */
export const wetLight = (wet: number): number => 1 - 0.45 * wet;

/** Which copy key an NPC speaks from: rain-specific lines when it is raining and they exist. */
export function npcLinesKey(
  id: string,
  raining: boolean,
  has: (path: string) => boolean,
  festival = false,
): string {
  if (raining && has(`npc.${id}.rain`)) return `npc.${id}.rain`;
  if (festival && has(`npc.${id}.festival`)) return `npc.${id}.festival`;
  return `npc.${id}.lines`;
}
