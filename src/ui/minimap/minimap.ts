import type { AABB } from '@/contracts';

/** Pure maths for the minimap (D-03): fit world bounds into a box and project points into it. */
export interface MapFit {
  scale: number;
  width: number;
  height: number;
  padding: number;
  minX: number;
  minZ: number;
}

export function fitMap(
  bounds: [number, number, number, number],
  box: { width: number; height: number },
  padding = 6,
): MapFit {
  const [minX, minZ, maxX, maxZ] = bounds;
  const w = Math.max(0.001, maxX - minX);
  const d = Math.max(0.001, maxZ - minZ);
  const scale = Math.min((box.width - padding * 2) / w, (box.height - padding * 2) / d);
  return {
    scale,
    width: w * scale + padding * 2,
    height: d * scale + padding * 2,
    padding,
    minX,
    minZ,
  };
}

/** World (x, z) to map pixels. North (-z) is up. */
export function project(fit: MapFit, x: number, z: number): [number, number] {
  return [(x - fit.minX) * fit.scale + fit.padding, (z - fit.minZ) * fit.scale + fit.padding];
}

export interface MapRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Wall footprint as a pixel rectangle, clipped away when it is too small to see. */
export function wallRect(fit: MapFit, box: AABB): MapRect {
  const [x0, y0] = project(fit, box.min[0], box.min[2]);
  const [x1, y1] = project(fit, box.max[0], box.max[2]);
  return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
}

/** Rotation in degrees for an arrow that points along the avatar's facing (forward = (sin, cos)). */
export const headingDegrees = (rotationY: number): number => (-rotationY * 180) / Math.PI;
