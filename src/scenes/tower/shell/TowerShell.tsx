import { Suspense, useEffect, useMemo } from 'react';
import { registerInteractable } from '@/core/interactables';
import { PlayerController } from '@/core/player/PlayerController';
import { getFloor } from '@/core/registry';
import { t } from '@/core/copy';
import { useGameStore } from '@/core/store';
import { FloorEggs } from './FloorEggs';
import { openLift } from './liftUi';

/**
 * Tower shell (A-10), 3D side. Mounts exactly one floor at a time, supplies the player, and puts
 * an interactable on the floor's `lift` anchor. Floors only draw their room.
 */
export default function TowerShell() {
  const floorId = useGameStore((s) => s.floor) ?? 'G';
  const module = getFloor(floorId);
  if (!module) return null;
  return <FloorHost key={floorId} floorId={floorId} />;
}

function FloorHost({ floorId }: { floorId: string }) {
  const module = getFloor(floorId as Parameters<typeof getFloor>[0])!;
  const spawnAnchor = useGameStore((s) => s.spawnAnchor);
  const anchor =
    module.anchors.find((a) => a.id === spawnAnchor) ??
    module.anchors.find((a) => a.id === 'spawn') ??
    module.anchors[0]!;
  const spawn = useMemo(
    () => ({ position: anchor.position, rotationY: anchor.rotationY }),
    // Read once per floor visit: a later anchor change must not teleport the player.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const lift = module.anchors.find((a) => a.id === 'lift');

  useEffect(() => {
    if (!lift) return;
    return registerInteractable({
      id: `lift-${floorId}`,
      position: lift.position,
      radius: 3.4,
      verb: t('tower.lift.verb'),
      label: t('tower.lift.label'),
      onInteract: openLift,
    });
  }, [lift, floorId]);

  const Scene = module.Scene;
  return (
    <>
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <FloorEggs floor={floorId as Parameters<typeof getFloor>[0]} />
      <PlayerController spawn={spawn} colliders={module.colliders} bounds={module.map.bounds} />
    </>
  );
}
