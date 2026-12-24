import type { MapDef } from '@/contracts';
import { look } from '@/core/npc/looks';
import type { NpcDef } from '@/core/npc/npc';

export const NPCS: NpcDef[] = [
  {
    id: 'chaiBhaiya',
    avatar: look({
      body: 1,
      skin: 3,
      hairStyle: 1,
      hairColor: 0,
      outfit: 'kurta',
      accessories: { chai: true },
    }),
    home: [-8, -6.9],
    yaw: 0,
  },
  {
    id: 'intern',
    avatar: look({
      body: 0,
      skin: 1,
      hairStyle: 3,
      hairColor: 1,
      outfit: 'hoodie',
      accessories: { backpack: true },
    }),
    home: [-2, 4.5],
    yaw: Math.PI / 2,
    route: [
      [-2, 4.5],
      [3, 4.5],
      [3, 1.5],
    ],
    speed: 0.9,
    pause: 2,
  },
];

export const NPC_POIS: MapDef['pois'] = NPCS.filter((n) => !n.route).map((n) => ({
  id: `npc-${n.id}`,
  label: n.id,
  position: [n.home[0], 0, n.home[1]],
  kind: 'npc',
}));
