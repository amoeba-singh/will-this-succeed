import type { MapDef } from '@/contracts';
import { look } from '@/core/npc/looks';
import type { NpcDef } from '@/core/npc/npc';

/** People of the district (A-07). Positions are checked against the layout by npcs.test.ts. */
export const NPCS: NpcDef[] = [
  {
    id: 'phoolwali',
    avatar: look({ body: 2, skin: 3, hairStyle: 2, hairColor: 0, outfit: 'saree' }),
    home: [-2, 12.6],
    yaw: Math.PI,
  },
  {
    id: 'dabbawala',
    avatar: look({ body: 1, skin: 2, hairStyle: 0, hairColor: 0, outfit: 'kurta' }),
    home: [-24, -1.5],
    yaw: Math.PI / 2,
    route: [
      [-24, -1.5],
      [22, -1.5],
    ],
    speed: 1.8,
    pause: 2,
  },
  {
    id: 'constable',
    avatar: look({ body: 1, skin: 1, hairStyle: 0, hairColor: 0, outfit: 'blazer' }),
    home: [0, 22.2],
    yaw: 0,
  },
  {
    id: 'raju',
    avatar: look({
      body: 1,
      skin: 3,
      hairStyle: 1,
      hairColor: 0,
      outfit: 'kurta',
      accessories: { chai: true },
    }),
    home: [11.4, -8.2],
    yaw: 0,
  },
  {
    id: 'sunita',
    avatar: look({ body: 2, skin: 2, hairStyle: 2, hairColor: 1, outfit: 'saree' }),
    home: [-13.2, -10.2],
    yaw: 0.3,
  },
  {
    id: 'auto',
    avatar: look({
      body: 1,
      skin: 1,
      hairStyle: 3,
      hairColor: 2,
      outfit: 'shirt',
      accessories: { specs: true },
    }),
    home: [-17.4, 19.8],
    yaw: Math.PI,
  },
  {
    id: 'guard',
    avatar: look({
      body: 2,
      skin: 2,
      hairStyle: 0,
      hairColor: 0,
      outfit: 'blazer',
      lanyard: '#8fd3ff',
    }),
    home: [3.6, -20.2],
    yaw: 0,
  },
  {
    id: 'meera',
    avatar: look({
      body: 0,
      skin: 2,
      hairStyle: 2,
      hairColor: 0,
      outfit: 'blazer',
      accessories: { backpack: true },
    }),
    home: [-8, 3],
    yaw: Math.PI / 2,
    route: [
      [-8, 3],
      [8, 3],
    ],
    speed: 1.5,
    pause: 2.5,
  },
  {
    id: 'karan',
    avatar: look({
      body: 1,
      skin: 3,
      hairStyle: 1,
      hairColor: 1,
      outfit: 'hoodie',
      accessories: { backpack: true },
    }),
    home: [-26, 12],
    yaw: 0,
    route: [
      [-26, 12],
      [-26, 18],
      [-31, 16],
    ],
    speed: 0.8,
    pause: 3,
  },
  {
    id: 'jogger',
    avatar: look({ body: 0, skin: 1, hairStyle: 3, hairColor: 3, outfit: 'hoodie' }),
    home: [-5, -3],
    yaw: Math.PI / 2,
    route: [
      [-5, -3],
      [5, -3],
      [5, -13],
      [-5, -13],
    ],
    run: true,
    pause: 0.2,
  },
];

export const NPC_POIS: MapDef['pois'] = NPCS.filter((n) => !n.route).map((n) => ({
  id: `npc-${n.id}`,
  label: n.id,
  position: [n.home[0], 0, n.home[1]],
  kind: 'npc',
}));
