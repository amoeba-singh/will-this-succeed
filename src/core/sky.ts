import { nightFactor } from './clock';

/**
 * Minimal sky colour helper. Pure. A-03 (day/night rig) extends this file with sun, moon and fog;
 * scenes that only need a background colour (landing, station picker) use it today.
 */
export type Rgb = [number, number, number];

export const SKY_NIGHT: Rgb = [0.039, 0.063, 0.094]; // #0a1018
export const SKY_DAY: Rgb = [0.55, 0.75, 0.91]; // soft Mumbai daylight blue
export const SKY_TWILIGHT: Rgb = [0.85, 0.47, 0.3]; // dusk and dawn glow

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Sky colour for a world-clock hour (0 to 24), written into `out` (0..1 floats) to avoid per-frame
 * allocation. Night and day are the pure colours; the twilight glow peaks halfway through dusk/dawn.
 */
export function skyRgbAt(hours: number, out: Rgb = [0, 0, 0]): Rgb {
  const night = nightFactor(hours);
  const glow = 4 * night * (1 - night) * 0.75; // 0 at full day/night, 0.75 at the midpoint
  for (let i = 0; i < 3; i++) {
    const base = mix(SKY_DAY[i]!, SKY_NIGHT[i]!, night);
    out[i] = mix(base, SKY_TWILIGHT[i]!, glow);
  }
  return out;
}

/** 0 (full daylight) to 1 (deep night): how strongly lit windows and lamps should glow. */
export function glowFactor(hours: number): number {
  return nightFactor(hours);
}

/**
 * Sun and moon positions for a world-clock hour (A-03). The sun rises at 6:00, peaks at 12:00 and
 * sets at 18:00; the moon is exactly opposite. `elevation` is -1..1 (sine of the angle above the
 * horizon); `position` is a point on a sphere of the given radius, suitable for a light.
 */
export interface CelestialBody {
  elevation: number;
  position: [number, number, number];
}

export function sunState(hours: number, radius = 60): CelestialBody {
  const a = ((hours - 6) / 24) * Math.PI * 2;
  const elevation = Math.sin(a);
  return { elevation, position: [Math.cos(a) * radius, elevation * radius, radius * 0.35] };
}

export function moonState(hours: number, radius = 60): CelestialBody {
  const sun = sunState(hours, radius);
  return {
    elevation: -sun.elevation,
    position: [-sun.position[0], -sun.position[1], sun.position[2]],
  };
}

/** Direct-light colour of the sun: warm near the horizon, near white high up. Written into `out`. */
export function sunColorAt(elevation: number, out: Rgb = [1, 1, 1]): Rgb {
  const high = Math.min(1, Math.max(0, elevation * 2.2));
  out[0] = 1;
  out[1] = 0.62 + 0.36 * high;
  out[2] = 0.35 + 0.6 * high;
  return out;
}
