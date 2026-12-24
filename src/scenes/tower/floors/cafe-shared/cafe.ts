import type { AABB, MapDef, SceneAnchor } from '@/contracts';
import { look } from '@/core/npc/looks';
import type { NpcDef } from '@/core/npc/npc';
import { findPantrySpot, pantryCollider, type PantrySpot } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/**
 * The two cafeterias (floors 1 and 5 in the lift). One layout builder, two looks: food counters
 * along the back wall, a dining area in the middle, a chai point in one front corner, and the
 * lift on the front wall. Invented food stalls only: no real brands or restaurants.
 */
export type CafeId = 'cafe1' | 'cafe2';

export const SIZE = { width: 28, depth: 18, height: 5 } as const;
export const LIFT_X = 6;

export interface CounterDef {
  /** Copy key under cafe.<id>.counters. */
  key: string;
  x: number;
  accent: string;
  /** Food colours shown on the counter. */
  food: string[];
}

export interface CafeVariant {
  id: CafeId;
  counters: CounterDef[];
  chai: { x: number; z: number };
  tables: [number, number][];
  palette: { floor: string; wall: string; ceiling: string; accent: string };
}

const TABLE_ROWS = { a: -2.2, b: 2.4 } as const;

export const VARIANTS: Record<CafeId, CafeVariant> = {
  cafe1: {
    id: 'cafe1',
    counters: [
      { key: 'tiffin', x: -10.5, accent: '#e8a02f', food: ['#f4efe0', '#e0b050', '#c97a3a'] },
      { key: 'chaat', x: -6, accent: '#d94f3a', food: ['#e8c26a', '#5aa04a', '#d94f3a'] },
      { key: 'sandwich', x: -1.5, accent: '#6aa84f', food: ['#e9d3a0', '#6aa84f', '#d94f3a'] },
      { key: 'juice', x: 3, accent: '#f08a24', food: ['#f08a24', '#e8412f', '#7bbf3a'] },
    ],
    chai: { x: -11.2, z: 7.2 },
    tables: [
      [-9, TABLE_ROWS.a],
      [-4.5, TABLE_ROWS.a],
      [0, TABLE_ROWS.a],
      [4.5, TABLE_ROWS.a],
      [9, TABLE_ROWS.a],
      [-9, TABLE_ROWS.b],
      [-4.5, TABLE_ROWS.b],
      [0, TABLE_ROWS.b],
      [9, TABLE_ROWS.b],
    ],
    palette: { floor: '#b98a5e', wall: '#ecd3a0', ceiling: '#f5e9cc', accent: '#e07b39' },
  },
  cafe2: {
    id: 'cafe2',
    counters: [
      { key: 'thali', x: -3, accent: '#2f8f6b', food: ['#f4efe0', '#e0b050', '#c0392b'] },
      { key: 'rolls', x: 1.5, accent: '#c0392b', food: ['#e9d3a0', '#c97a3a', '#6aa84f'] },
      { key: 'wok', x: 6, accent: '#3b7dd8', food: ['#e9c46a', '#d94f3a', '#6aa84f'] },
      { key: 'mithai', x: 10.5, accent: '#e84a8a', food: ['#f4c542', '#e84a8a', '#f4efe0'] },
    ],
    chai: { x: 11.2, z: 7.2 },
    tables: [
      [-9, TABLE_ROWS.a],
      [-4.5, TABLE_ROWS.a],
      [0, TABLE_ROWS.a],
      [4.5, TABLE_ROWS.a],
      [9, TABLE_ROWS.a],
      [-9, TABLE_ROWS.b],
      [-4.5, TABLE_ROWS.b],
      [0, TABLE_ROWS.b],
    ],
    palette: { floor: '#6f8f78', wall: '#d9e6d0', ceiling: '#eef3e8', accent: '#2f8f6b' },
  },
};

export const COUNTER_Z = -7.6;
export const COUNTER_SIZE = { w: 3.6, d: 1.3, h: 1.1 } as const;
export const CHAI_SIZE = { w: 4.2, d: 1.4, h: 1.1 } as const;
export const TABLE_R = 0.95;

export interface Cafe {
  variant: CafeVariant;
  anchors: SceneAnchor[];
  colliders: AABB[];
  map: MapDef;
  pantry: PantrySpot;
  npcs: NpcDef[];
}

const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [LIFT_X, 0, SIZE.depth / 2 - 2.6], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, SIZE.depth / 2 - 2.6], rotationY: Math.PI },
  { id: 'lift', position: [LIFT_X, 0, SIZE.depth / 2 - 1.4], rotationY: Math.PI },
];

const NPC_SETS: Record<CafeId, NpcDef[]> = {
  cafe1: [
    {
      id: 'cafeCook1',
      avatar: look({ body: 2, skin: 2, hairStyle: 2, hairColor: 0, outfit: 'saree' }),
      home: [-6.75, 0.1],
      yaw: Math.PI,
    },
    {
      id: 'cafeDiner1',
      avatar: look({
        body: 0,
        skin: 1,
        hairStyle: 3,
        hairColor: 1,
        outfit: 'hoodie',
        accessories: { backpack: true },
      }),
      home: [-10, 0.1],
      yaw: Math.PI / 2,
      route: [
        [-10, 0.1],
        [10, 0.1],
      ],
      speed: 0.8,
      pause: 2.5,
    },
  ],
  cafe2: [
    {
      id: 'cafeCook2',
      avatar: look({ body: 1, skin: 3, hairStyle: 0, hairColor: 0, outfit: 'kurta' }),
      home: [6.75, 0.1],
      yaw: Math.PI,
    },
    {
      id: 'cafeDiner2',
      avatar: look({
        body: 2,
        skin: 2,
        hairStyle: 1,
        hairColor: 2,
        outfit: 'blazer',
        lanyard: '#8fd3ff',
      }),
      home: [10, 0.1],
      yaw: -Math.PI / 2,
      route: [
        [10, 0.1],
        [-10, 0.1],
      ],
      speed: 0.8,
      pause: 2.5,
    },
  ],
};

export function makeCafe(id: CafeId): Cafe {
  const variant = VARIANTS[id];
  const base: AABB[] = [
    ...wallColliders(SIZE),
    ...variant.counters.map((c) =>
      boxAt(c.x, COUNTER_Z, COUNTER_SIZE.w, COUNTER_SIZE.d, COUNTER_SIZE.h),
    ),
    boxAt(variant.chai.x, variant.chai.z, CHAI_SIZE.w, CHAI_SIZE.d, CHAI_SIZE.h),
    ...variant.tables.map(([x, z]) => boxAt(x, z, TABLE_R * 2 + 0.3, TABLE_R * 2 + 0.3, 0.8)),
  ];
  const pantry = findPantrySpot(SIZE, base, ANCHORS);
  const colliders = [...base, pantryCollider(pantry)];
  const npcs = NPC_SETS[id];
  return {
    variant,
    anchors: ANCHORS,
    colliders,
    pantry,
    npcs,
    map: {
      bounds: roomBounds(SIZE),
      walls: colliders,
      pois: [
        { id: 'lift', label: 'Lift', position: [LIFT_X, 0, SIZE.depth / 2 - 1.4], kind: 'door' },
        {
          id: 'chai',
          label: 'Chai point',
          position: [variant.chai.x, 0, variant.chai.z],
          kind: 'landmark',
        },
      ],
    },
  };
}
