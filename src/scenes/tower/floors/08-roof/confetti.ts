/** Confetti for the Closing Bell finale (D-10). Pure particle maths; the overlay draws it. */
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hue: number;
  spin: number;
  angle: number;
  life: number;
}

export const GRAVITY = 520;
export const COUNT = 140;

export function spawn(width: number, rand: () => number, count = COUNT): Particle[] {
  return Array.from({ length: count }, () => ({
    x: rand() * width,
    y: -20 - rand() * 200,
    vx: (rand() - 0.5) * 160,
    vy: 60 + rand() * 180,
    size: 6 + rand() * 8,
    hue: Math.floor(rand() * 360),
    spin: (rand() - 0.5) * 10,
    angle: rand() * Math.PI * 2,
    life: 0,
  }));
}

export function step(ps: readonly Particle[], dt: number, height: number): Particle[] {
  return ps
    .map((p) => ({
      ...p,
      x: p.x + p.vx * dt,
      y: p.y + p.vy * dt,
      vy: p.vy + GRAVITY * dt * 0.35,
      vx: p.vx * (1 - 0.4 * dt),
      angle: p.angle + p.spin * dt,
      life: p.life + dt,
    }))
    .filter((p) => p.y < height + 40);
}
