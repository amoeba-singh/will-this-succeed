import { describe, expect, it } from 'vitest';
import { PLAYER_RADIUS } from '@/core/player/movement';
import { COLLIDERS } from './layout';
import {
  GOLDEN_PATH,
  MAX_GAP_SECONDS,
  MAX_WALK_SECONDS,
  beats,
  longestQuietSeconds,
  sample,
  walkSeconds,
} from './pacing';

describe('encounter pacing', () => {
  it('there is always something to see within 8 seconds of walking', () => {
    expect(longestQuietSeconds()).toBeLessThanOrEqual(MAX_GAP_SECONDS);
  });

  it('the walk from the station to the tower stays short', () => {
    expect(walkSeconds()).toBeLessThanOrEqual(MAX_WALK_SECONDS);
  });

  it('a quiet stretch is detected when beats are removed', () => {
    expect(longestQuietSeconds(GOLDEN_PATH, [[500, 500]])).toBeGreaterThan(MAX_GAP_SECONDS);
    expect(beats().length).toBeGreaterThan(15);
  });

  it('the golden path keeps a comfortable lane clear of every collider', () => {
    const lane = PLAYER_RADIUS + 0.5;
    for (const [x, z] of sample(GOLDEN_PATH, 0.5)) {
      const blocked = COLLIDERS.find(
        (b) =>
          b.max[1] > 0.3 &&
          x > b.min[0] - lane &&
          x < b.max[0] + lane &&
          z > b.min[2] - lane &&
          z < b.max[2] + lane,
      );
      expect(blocked, `blocked at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeUndefined();
    }
  });
});
