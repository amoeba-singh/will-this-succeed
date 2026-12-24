/** Pure helpers for photo mode (D-06). */
const pad = (n: number): string => String(n).padStart(2, '0');

export function photoFileName(d: Date): string {
  return `next-station-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;
}

/** Height of the caption strip for a given image width. */
export const stripHeight = (width: number): number => Math.max(36, Math.round(width * 0.04));
