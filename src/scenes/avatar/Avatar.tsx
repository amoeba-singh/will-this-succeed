import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import type { AvatarConfig } from '@/contracts';
import { bodyOf, hairColorOf, hairStyleOf, outfitOf, skinOf } from './catalog';

export type AvatarAnimation = 'idle' | 'walk' | 'run' | 'wave';

interface AvatarProps {
  config: AvatarConfig;
  animation?: AvatarAnimation;
}

const EYE = '#1b1b22';
const PANTS = '#363d4c';
const SHOES = '#14161c';

/**
 * Procedural low-poly character (B-05). Feet are at y = 0, the figure faces +z and is about 1.9 tall.
 * Mount it anywhere (any parent Object3D), e.g. inside the player controller.
 */
export function Avatar({ config, animation = 'idle' }: AvatarProps) {
  const body = bodyOf(config);
  const skin = skinOf(config);
  const hair = hairColorOf(config);
  const hairKey = hairStyleOf(config).key;
  const outfit = outfitOf(config);
  const { backpack, specs, tie, chai } = config.accessories;
  const w = body.width;
  const isSaree = config.outfit === 'saree';
  const isKurta = config.outfit === 'kurta';
  const isHoodie = config.outfit === 'hoodie';
  const isBlazer = config.outfit === 'blazer';
  const torsoH = isKurta ? 0.95 : 0.62;
  const torsoY = isKurta ? 1.02 : 1.2;

  const root = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const rate = animation === 'run' ? 11 : animation === 'walk' ? 7 : 0;
    const swing = animation === 'run' ? 0.9 : animation === 'walk' ? 0.55 : 0;
    const s = Math.sin(t * rate) * swing;
    if (legL.current) legL.current.rotation.x = s;
    if (legR.current) legR.current.rotation.x = -s;
    if (armL.current) armL.current.rotation.x = -s * 0.9;
    if (armR.current)
      armR.current.rotation.x =
        animation === 'wave' ? -2.6 + Math.sin(t * 9) * 0.35 : chai ? -0.9 : s * 0.9;
    if (armR.current) armR.current.rotation.z = animation === 'wave' ? -0.2 : 0;
    if (root.current) {
      const bob = rate > 0 ? Math.abs(Math.sin(t * rate)) * 0.06 : Math.sin(t * 1.8) * 0.012;
      root.current.position.y = bob;
    }
  });

  return (
    <group scale={[1, body.height, 1]}>
      <group ref={root}>
        {/* legs */}
        {([-1, 1] as const).map((side) => (
          <group key={side} ref={side === -1 ? legL : legR} position={[side * 0.13 * w, 0.86, 0]}>
            <mesh position={[0, -0.4, 0]}>
              <boxGeometry args={[0.18 * w, 0.8, 0.2]} />
              <meshStandardMaterial color={isSaree ? outfit.color : PANTS} flatShading />
            </mesh>
            <mesh position={[0, -0.82, 0.04]}>
              <boxGeometry args={[0.2 * w, 0.08, 0.3]} />
              <meshStandardMaterial color={SHOES} flatShading />
            </mesh>
          </group>
        ))}

        {/* torso */}
        <mesh position={[0, torsoY, 0]}>
          <boxGeometry args={[0.52 * w, torsoH, 0.28]} />
          <meshStandardMaterial color={outfit.color} flatShading />
        </mesh>
        {isSaree && (
          <>
            <mesh position={[0, 0.62, 0]}>
              <cylinderGeometry args={[0.26 * w, 0.34 * w, 0.62, 10]} />
              <meshStandardMaterial color={outfit.color} flatShading />
            </mesh>
            <mesh position={[0.06 * w, 1.24, 0.15]} rotation={[0, 0, -0.55]}>
              <boxGeometry args={[0.7 * w, 0.1, 0.05]} />
              <meshStandardMaterial color={outfit.trim} flatShading />
            </mesh>
          </>
        )}
        {isKurta && (
          <mesh position={[0, 1.38, 0.145]}>
            <boxGeometry args={[0.07, 0.3, 0.02]} />
            <meshStandardMaterial color={outfit.trim} flatShading />
          </mesh>
        )}
        {isHoodie && (
          <mesh position={[0, 1.5, -0.1]}>
            <boxGeometry args={[0.4 * w, 0.14, 0.14]} />
            <meshStandardMaterial color={outfit.trim} flatShading />
          </mesh>
        )}
        {isBlazer && (
          <>
            {([-1, 1] as const).map((side) => (
              <mesh
                key={side}
                position={[side * 0.1 * w, 1.34, 0.145]}
                rotation={[0, 0, side * 0.35]}
              >
                <boxGeometry args={[0.07, 0.34, 0.02]} />
                <meshStandardMaterial color={outfit.trim} flatShading />
              </mesh>
            ))}
            <mesh position={[0, 1.34, 0.14]}>
              <boxGeometry args={[0.12, 0.34, 0.02]} />
              <meshStandardMaterial color="#e8edf3" flatShading />
            </mesh>
          </>
        )}
        {tie && (
          <mesh position={[0, 1.3, 0.155]}>
            <boxGeometry args={[0.07, 0.4, 0.02]} />
            <meshStandardMaterial color="#b3315a" flatShading />
          </mesh>
        )}

        {/* lanyard strap and card */}
        <mesh position={[0, 1.4, 0.16]}>
          <boxGeometry args={[0.2 * w, 0.025, 0.012]} />
          <meshStandardMaterial color={config.lanyard} flatShading />
        </mesh>
        <mesh position={[-0.1 * w, 1.46, 0.145]} rotation={[0, 0, -0.9]}>
          <boxGeometry args={[0.14, 0.025, 0.012]} />
          <meshStandardMaterial color={config.lanyard} flatShading />
        </mesh>
        <mesh position={[0.1 * w, 1.46, 0.145]} rotation={[0, 0, 0.9]}>
          <boxGeometry args={[0.14, 0.025, 0.012]} />
          <meshStandardMaterial color={config.lanyard} flatShading />
        </mesh>
        <mesh position={[0, 1.2, 0.165]}>
          <boxGeometry args={[0.14, 0.19, 0.012]} />
          <meshStandardMaterial color="#f4f1ea" flatShading />
        </mesh>

        {/* arms */}
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            ref={side === -1 ? armL : armR}
            position={[side * (0.26 * w + 0.09), 1.46, 0]}
          >
            <mesh position={[0, -0.27, 0]}>
              <boxGeometry args={[0.13, 0.54, 0.15]} />
              <meshStandardMaterial color={outfit.color} flatShading />
            </mesh>
            <mesh position={[0, -0.58, 0]}>
              <sphereGeometry args={[0.07, 8, 6]} />
              <meshStandardMaterial color={skin} flatShading />
            </mesh>
            {side === 1 && chai && (
              <group position={[0, -0.62, 0.1]}>
                <mesh>
                  <cylinderGeometry args={[0.05, 0.04, 0.1, 8]} />
                  <meshStandardMaterial color="#f4f1ea" flatShading />
                </mesh>
                <mesh position={[0, 0.045, 0]}>
                  <cylinderGeometry args={[0.044, 0.044, 0.01, 8]} />
                  <meshStandardMaterial color="#8a5a2b" flatShading />
                </mesh>
              </group>
            )}
          </group>
        ))}

        {/* head */}
        <mesh position={[0, 1.74, 0]}>
          <sphereGeometry args={[0.22, 14, 12]} />
          <meshStandardMaterial color={skin} flatShading />
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh key={side} position={[side * 0.08, 1.76, 0.19]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshStandardMaterial color={EYE} />
          </mesh>
        ))}
        {specs &&
          ([-1, 1] as const).map((side) => (
            <mesh key={side} position={[side * 0.08, 1.76, 0.2]}>
              <torusGeometry args={[0.052, 0.008, 6, 14]} />
              <meshStandardMaterial color="#14161c" />
            </mesh>
          ))}
        {specs && (
          <mesh position={[0, 1.76, 0.205]}>
            <boxGeometry args={[0.05, 0.008, 0.008]} />
            <meshStandardMaterial color="#14161c" />
          </mesh>
        )}

        <Hair style={hairKey} color={hair} />

        {backpack && (
          <group position={[0, 1.2, -0.24]}>
            <mesh>
              <boxGeometry args={[0.4 * w, 0.5, 0.18]} />
              <meshStandardMaterial color="#3a4452" flatShading />
            </mesh>
            <mesh position={[0, -0.12, -0.1]}>
              <boxGeometry args={[0.28 * w, 0.18, 0.04]} />
              <meshStandardMaterial color="#4c5a6e" flatShading />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

function Hair({ style, color }: { style: string; color: string }) {
  const mat = <meshStandardMaterial color={color} flatShading />;
  switch (style) {
    case 'bald':
      return null;
    case 'buzz':
      return (
        <mesh position={[0, 1.78, -0.01]} scale={[1, 0.9, 1.02]}>
          <sphereGeometry args={[0.225, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
          {mat}
        </mesh>
      );
    case 'curly':
      return (
        <group position={[0, 1.84, 0]}>
          {[
            [0, 0.04, 0],
            [-0.14, 0, 0.02],
            [0.14, 0, 0.02],
            [-0.09, 0.05, -0.1],
            [0.09, 0.05, -0.1],
            [0, 0.0, -0.15],
          ].map((p, i) => (
            <mesh key={i} position={[p[0]!, p[1]!, p[2]!]}>
              <sphereGeometry args={[0.1, 8, 6]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    case 'long':
      return (
        <group>
          <mesh position={[0, 1.79, -0.015]} scale={[1, 0.95, 1.05]}>
            <sphereGeometry args={[0.232, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            {mat}
          </mesh>
          <mesh position={[0, 1.55, -0.14]}>
            <boxGeometry args={[0.4, 0.55, 0.1]} />
            {mat}
          </mesh>
        </group>
      );
    case 'ponytail':
      return (
        <group>
          <mesh position={[0, 1.79, -0.015]} scale={[1, 0.95, 1.05]}>
            <sphereGeometry args={[0.232, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            {mat}
          </mesh>
          <mesh position={[0, 1.66, -0.26]} rotation={[0.35, 0, 0]}>
            <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
            {mat}
          </mesh>
        </group>
      );
    case 'bun':
      return (
        <group>
          <mesh position={[0, 1.79, -0.015]} scale={[1, 0.95, 1.05]}>
            <sphereGeometry args={[0.232, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            {mat}
          </mesh>
          <mesh position={[0, 2.02, -0.04]}>
            <sphereGeometry args={[0.1, 10, 8]} />
            {mat}
          </mesh>
        </group>
      );
    case 'sidePart':
      return (
        <group>
          <mesh position={[0, 1.8, -0.01]} scale={[1, 0.95, 1.05]}>
            <sphereGeometry args={[0.232, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
            {mat}
          </mesh>
          <mesh position={[0.1, 1.9, 0.12]} rotation={[0.5, 0, -0.4]}>
            <boxGeometry args={[0.22, 0.06, 0.12]} />
            {mat}
          </mesh>
        </group>
      );
    default:
      return (
        <mesh position={[0, 1.8, -0.01]} scale={[1, 0.95, 1.05]}>
          <sphereGeometry args={[0.232, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          {mat}
        </mesh>
      );
  }
}
