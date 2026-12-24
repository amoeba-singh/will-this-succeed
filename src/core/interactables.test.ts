import { describe, expect, it } from 'vitest';
import type { Interactable } from '@/contracts';
import { pickInteractable } from './interactables';

const make = (id: string, x: number, z: number, radius = 3): Interactable => ({
  id,
  position: [x, 0, z],
  radius,
  verb: 'USE',
  label: id,
  onInteract: () => {},
});

describe('pickInteractable', () => {
  it('returns nothing when out of range', () => {
    expect(pickInteractable([make('a', 10, 0)], 0, 0, 0)).toBeUndefined();
  });

  it('picks the nearest of two overlapping interactables', () => {
    const far = make('far', 0, 2.5);
    const near = make('near', 0, 1.8);
    expect(pickInteractable([far, near], 0, 0, 0)?.id).toBe('near');
  });

  it('ignores things behind you unless very close', () => {
    const behind = make('behind', 0, -2.5);
    expect(pickInteractable([behind], 0, 0, 0)).toBeUndefined(); // facing +z
    expect(pickInteractable([make('close', 0, -1, 3)], 0, 0, 0)?.id).toBe('close');
  });
});

describe('pickInteractable without aiming (touch)', () => {
  const behind: Interactable = {
    id: 'behind',
    position: [0, 0, -3],
    radius: 4,
    verb: 'USE',
    label: 'Behind',
    onInteract: () => undefined,
  };
  it('ignores facing only when asked', () => {
    expect(pickInteractable([behind], 0, 0, 0)).toBeUndefined();
    expect(pickInteractable([behind], 0, 0, 0, true)?.id).toBe('behind');
  });
});
