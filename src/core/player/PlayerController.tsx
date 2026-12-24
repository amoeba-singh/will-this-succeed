import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Vector3, type Group } from 'three';
import type { AABB } from '@/contracts';
import { Avatar, type AvatarAnimation } from '@/scenes/avatar/Avatar';
import { clampToBounds, firstHit, moveWithCollision } from '../collision';
import { clearInteractable, updateInteractable } from '../interactables';
import { useGameStore } from '../store';
import { usePlayerInput } from './input';
import { getTouch } from './touchInput';
import {
  PLAYER_RADIUS,
  RUN_SPEED,
  WALK_SPEED,
  gaitOf,
  orbitOffset,
  recenterYaw,
  steerYaw,
  stepVelocity,
  turnToward,
  walkKeys,
  wishDirection,
  type XZ,
} from './movement';

interface Props {
  /** Where to start, and which way the avatar faces (forward = (sin, cos)). */
  spawn: { position: [number, number, number]; rotationY: number };
  colliders: readonly AABB[];
  /** minX, minZ, maxX, maxZ */
  bounds: [number, number, number, number];
  /** Replace the default avatar (any element, feet at y = 0). */
  children?: ReactNode;
}

const CAMERA_DISTANCE = 5.6;
const TARGET_HEIGHT = 1.55;
const STORE_SYNC_SECONDS = 0.1;

/**
 * Third-person player (A-04): WASD/arrows, Shift to run, drag to orbit the camera, wall sliding,
 * and a camera that is pulled in front of walls. Mount it inside a scene's <Canvas> content.
 */
export function PlayerController({ spawn, colliders, bounds, children }: Props) {
  const input = usePlayerInput();
  const avatar = useGameStore((s) => s.avatar);
  const setPlayerTransform = useGameStore((s) => s.setPlayerTransform);
  const setRunning = useGameStore((s) => s.setRunning);
  const setControlsEnabled = useGameStore((s) => s.setControlsEnabled);
  const gl = useThree((s) => s.gl);

  const group = useRef<Group>(null);
  const pos = useRef<XZ>([spawn.position[0], spawn.position[2]]);
  const vel = useRef<XZ>([0, 0]);
  const facing = useRef(spawn.rotationY);
  const yaw = useRef(spawn.rotationY);
  const pitch = useRef(0.38);
  const camPos = useRef<Vector3 | null>(null);
  const syncTimer = useRef(0);
  const gait = useRef<AvatarAnimation>('idle');
  const [animation, setAnimation] = useState<AvatarAnimation>('idle');
  const drag = useRef({ down: false, x: 0, y: 0 });
  const peekAge = useRef(99);
  const handledTeleport = useRef(useGameStore.getState().teleport?.id ?? 0);

  useEffect(() => {
    setControlsEnabled(true);
    return () => {
      setControlsEnabled(false);
      setRunning(false);
      clearInteractable();
    };
  }, [setControlsEnabled, setRunning]);

  useEffect(() => {
    const el = gl.domElement;
    const d = drag.current;
    const down = (e: PointerEvent) => {
      d.down = true;
      peekAge.current = 0;
      d.x = e.clientX;
      d.y = e.clientY;
    };
    const move = (e: PointerEvent) => {
      if (!d.down) return;
      peekAge.current = 0;
      yaw.current -= (e.clientX - d.x) * 0.0055;
      pitch.current = Math.min(1.1, Math.max(0.1, pitch.current + (e.clientY - d.y) * 0.004));
      d.x = e.clientX;
      d.y = e.clientY;
    };
    const up = () => {
      d.down = false;
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [gl]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const request = useGameStore.getState().teleport;
    if (request && request.id !== handledTeleport.current) {
      handledTeleport.current = request.id;
      pos.current = clampToBounds(
        [request.position[0], request.position[2]],
        bounds,
        PLAYER_RADIUS,
      );
      vel.current = [0, 0];
      facing.current = request.rotationY;
      yaw.current = request.rotationY;
      camPos.current = null; // snap the camera too: no swoosh across the roof
    }
    const { transitioning, controlsEnabled } = useGameStore.getState();
    const live = controlsEnabled && !transitioning;

    const touch = getTouch();
    const board = input.current.keys;
    const keys = touch.active
      ? { ...board, forward: board.forward || touch.forward, back: board.back || touch.back }
      : board;
    if (live) {
      // Left/right steer the camera and avatar; forward/back walk. No mouse needed.
      yaw.current = steerYaw(yaw.current, keys, dt, touch.turn);
      if (!drag.current.down) {
        peekAge.current += dt;
        yaw.current = recenterYaw(yaw.current, facing.current, peekAge.current, keys.back, dt);
      }
    }
    const wish = live ? wishDirection(walkKeys(keys), yaw.current) : null;
    const running = live && (input.current.run || touch.run);
    vel.current = stepVelocity(vel.current, wish, running ? RUN_SPEED : WALK_SPEED, dt);

    const next = moveWithCollision(
      pos.current,
      [vel.current[0] * dt, vel.current[1] * dt],
      PLAYER_RADIUS,
      colliders,
    );
    pos.current = clampToBounds(next, bounds, PLAYER_RADIUS);

    const speed = Math.hypot(vel.current[0], vel.current[1]);
    if (speed > 0.3)
      facing.current = turnToward(facing.current, Math.atan2(vel.current[0], vel.current[1]), dt);
    else if (live && (keys.left || keys.right || touch.turn !== 0))
      facing.current = turnToward(facing.current, yaw.current, dt);

    const g = gaitOf(vel.current, running);
    if (g !== gait.current) {
      gait.current = g;
      setAnimation(g);
      setRunning(g === 'run');
    }

    if (group.current) {
      group.current.position.set(pos.current[0], 0, pos.current[1]);
      group.current.rotation.y = facing.current;
    }

    // Follow camera: orbit around the player, pulled in front of any wall behind them.
    const target: [number, number, number] = [pos.current[0], TARGET_HEIGHT, pos.current[1]];
    const off = orbitOffset(yaw.current, pitch.current, CAMERA_DISTANCE);
    const desired: [number, number, number] = [
      target[0] + off[0],
      target[1] + off[1],
      target[2] + off[2],
    ];
    const hit = firstHit(target, desired, colliders);
    const k = Math.min(1, Math.max(0.18, hit - 0.08));
    const wanted = new Vector3(
      target[0] + off[0] * k,
      Math.max(0.35, target[1] + off[1] * k),
      target[2] + off[2] * k,
    );
    if (camPos.current === null)
      camPos.current = wanted.clone(); // snap on the first frame: no camera pop
    else camPos.current.lerp(wanted, 1 - Math.exp(-12 * dt));
    state.camera.position.copy(camPos.current);
    state.camera.lookAt(target[0], target[1], target[2]);

    if (live) updateInteractable(pos.current[0], pos.current[1], facing.current);
    else clearInteractable();

    syncTimer.current += dt;
    if (syncTimer.current >= STORE_SYNC_SECONDS) {
      syncTimer.current = 0;
      setPlayerTransform([pos.current[0], 0, pos.current[1]], facing.current);
    }
  });

  return (
    <group
      ref={group}
      position={[spawn.position[0], 0, spawn.position[2]]}
      rotation={[0, spawn.rotationY, 0]}
    >
      {children ?? <Avatar config={avatar} animation={animation} />}
    </group>
  );
}
