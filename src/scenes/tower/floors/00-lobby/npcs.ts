import type { MapDef } from '@/contracts';
import { look } from '@/core/npc/looks';
import type { NpcDef } from '@/core/npc/npc';

export const NPCS: NpcDef[] = [
  {
    id: 'asha',
    avatar: look({
      body: 0,
      skin: 2,
      hairStyle: 2,
      hairColor: 0,
      outfit: 'blazer',
      lanyard: '#8fd3ff',
    }),
    home: [-5, -3.5],
    yaw: 0,
  },
  {
    id: 'lobbyGuard',
    avatar: look({
      body: 2,
      skin: 3,
      hairStyle: 0,
      hairColor: 2,
      outfit: 'shirt',
      lanyard: '#8fd3ff',
    }),
    home: [2.8, -4.5],
    yaw: 0,
  },
];

export const NPC_POIS: MapDef['pois'] = NPCS.map((n) => ({
  id: `npc-${n.id}`,
  label: n.id,
  position: [n.home[0], 0, n.home[1]],
  kind: 'npc',
}));
