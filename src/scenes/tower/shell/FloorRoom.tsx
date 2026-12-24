import type { ReactNode } from 'react';
import { CityBackdrop } from '@/scenes/commute/CityBackdrop';
import type { RoomSize } from './roomKit';

interface RoomProps {
  size: RoomSize;
  floorColor?: string;
  wallColor?: string;
  ceilingColor?: string;
  /** Glass wall on the +x side with the city beyond it. */
  windows?: boolean;
  children?: ReactNode;
}

/**
 * Floor-template room (C-01): floor, ceiling, walls, ceiling light strips, and an optional glass
 * wall with the skyline beyond. Floors put their own props inside as children. The shell supplies
 * the player, so a floor only needs to return a <Room> with its props.
 */
export function Room({
  size,
  floorColor = '#c9c1b3',
  wallColor = '#e4e0d8',
  ceilingColor = '#f1efe9',
  windows = false,
  children,
}: RoomProps) {
  const { width: w, depth: d, height: h } = size;
  const strips = Math.max(1, Math.floor(w / 6));
  return (
    <group>
      <ambientLight intensity={0.7} color="#fff4e0" />
      <pointLight position={[0, h - 0.6, 0]} intensity={18} distance={w * 1.2} color="#fff1d6" />

      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[w, 0.1, d]} />
        <meshStandardMaterial color={floorColor} roughness={0.6} />
      </mesh>
      <mesh position={[0, h + 0.05, 0]}>
        <boxGeometry args={[w, 0.1, d]} />
        <meshStandardMaterial color={ceilingColor} />
      </mesh>
      {Array.from({ length: strips }, (_, i) => (
        <mesh key={i} position={[-w / 2 + ((i + 0.5) * w) / strips, h - 0.02, 0]}>
          <boxGeometry args={[0.5, 0.04, d * 0.7]} />
          <meshStandardMaterial color="#fffaf0" emissive="#fff3d2" emissiveIntensity={1.5} />
        </mesh>
      ))}

      {/* back, front and left walls */}
      <mesh position={[0, h / 2, -d / 2 - 0.1]}>
        <boxGeometry args={[w + 0.4, h, 0.2]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[0, h / 2, d / 2 + 0.1]}>
        <boxGeometry args={[w + 0.4, h, 0.2]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[-w / 2 - 0.1, h / 2, 0]}>
        <boxGeometry args={[0.2, h, d]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>

      {/* right wall: solid, or a glass curtain wall with the skyline outside */}
      {windows ? (
        <>
          <mesh position={[w / 2 + 0.05, h / 2, 0]}>
            <boxGeometry args={[0.06, h, d]} />
            <meshStandardMaterial color="#9fd3e6" transparent opacity={0.18} roughness={0.1} />
          </mesh>
          {Array.from({ length: Math.floor(d / 4) + 1 }, (_, i) => (
            <mesh key={i} position={[w / 2 + 0.05, h / 2, -d / 2 + (i * d) / Math.floor(d / 4)]}>
              <boxGeometry args={[0.14, h, 0.14]} />
              <meshStandardMaterial color="#38424e" />
            </mesh>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[w / 2 + 40, -0.06, 0]}>
            <planeGeometry args={[120, 160]} />
            <meshStandardMaterial color="#10161d" roughness={1} />
          </mesh>
          <group rotation={[0, -Math.PI / 2, 0]} position={[w / 2 + 6, 0, 0]}>
            <CityBackdrop seed={7} />
          </group>
        </>
      ) : (
        <mesh position={[w / 2 + 0.1, h / 2, 0]}>
          <boxGeometry args={[0.2, h, d]} />
          <meshStandardMaterial color={wallColor} />
        </mesh>
      )}

      {children}
    </group>
  );
}

/** A lift door set into a wall facing +z, centred at the given x on the back wall. */
export function LiftDoor({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[3.0, 2.6, 0.12]} />
        <meshStandardMaterial color="#b5bcc6" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[-0.37, 1.1, 0.08]}>
        <boxGeometry args={[0.7, 2.2, 0.04]} />
        <meshStandardMaterial color="#cfd5dc" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0.37, 1.1, 0.08]}>
        <boxGeometry args={[0.7, 2.2, 0.04]} />
        <meshStandardMaterial color="#cfd5dc" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.65, 0.08]}>
        <boxGeometry args={[1.0, 0.18, 0.04]} />
        <meshStandardMaterial color="#222" emissive="#ffb347" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[1.9, 1.2, 0.1]}>
        <boxGeometry args={[0.16, 0.34, 0.05]} />
        <meshStandardMaterial color="#222" emissive="#ffd68a" emissiveIntensity={1.0} />
      </mesh>
    </group>
  );
}
