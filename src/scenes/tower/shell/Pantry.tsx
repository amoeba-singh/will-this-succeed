import { useEffect } from 'react';
import { t } from '@/core/copy';
import { registerInteractable } from '@/core/interactables';
import { toast } from '@/ui/dialogs/toasts';
import { PANTRY_DEPTH, PANTRY_LENGTH, type PantrySpot } from './pantryLayout';

const FRUIT = ['#e8412f', '#f4a62a', '#7bbf3a', '#f0d84a', '#b565d9'];

/** Counter with a coffee machine on the left and a fruit counter on the right. Press E at each. */
export function Pantry({ spot }: { spot: PantrySpot }) {
  const { x, z, rotationY } = spot;
  // Interaction points sit in front of each half of the counter, in room coordinates.
  const fx = Math.sin(rotationY);
  const fz = Math.cos(rotationY);
  const rx = Math.cos(rotationY);
  const rz = -Math.sin(rotationY);
  const spotAt = (along: number): [number, number, number] => [
    x + rx * along + fx * 1.0,
    0,
    z + rz * along + fz * 1.0,
  ];
  const coffeeAt = spotAt(-0.8);
  const fruitAt = spotAt(0.8);
  const ckey = coffeeAt.join();
  const fkey = fruitAt.join();

  useEffect(() => {
    const offCoffee = registerInteractable({
      id: 'pantry-coffee',
      position: coffeeAt,
      radius: 1.4,
      verb: t('pantry.coffee.verb'),
      label: t('pantry.coffee.label'),
      onInteract: () => toast(t('pantry.coffee.lines')),
    });
    const offFruit = registerInteractable({
      id: 'pantry-fruit',
      position: fruitAt,
      radius: 1.4,
      verb: t('pantry.fruit.verb'),
      label: t('pantry.fruit.label'),
      onInteract: () => toast(t('pantry.fruit.lines')),
    });
    return () => {
      offCoffee();
      offFruit();
    };
    // The positions are derived from `spot`, keyed by their joined values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ckey, fkey]);

  return (
    <group position={[x, 0, z]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[PANTRY_LENGTH, 1.0, PANTRY_DEPTH]} />
        <meshStandardMaterial color="#6b4a2f" />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <boxGeometry args={[PANTRY_LENGTH + 0.1, 0.06, PANTRY_DEPTH + 0.1]} />
        <meshStandardMaterial color="#e8dfcf" />
      </mesh>
      {/* coffee machine */}
      <mesh position={[-0.8, 1.35, 0]}>
        <boxGeometry args={[0.7, 0.6, 0.55]} />
        <meshStandardMaterial color="#2b2f36" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[-0.8, 1.7, 0]}>
        <boxGeometry args={[0.5, 0.12, 0.45]} />
        <meshStandardMaterial color="#c0392b" />
      </mesh>
      <mesh position={[-0.8, 1.35, 0.29]}>
        <boxGeometry args={[0.45, 0.2, 0.03]} />
        <meshStandardMaterial color="#111" emissive="#ffb347" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[-0.35, 1.1, 0.1]}>
        <cylinderGeometry args={[0.07, 0.06, 0.12, 10]} />
        <meshStandardMaterial color="#f2eadb" />
      </mesh>
      {/* fruit counter: crates of fruit */}
      {[0, 1, 2].map((i) => (
        <group key={i} position={[0.35 + i * 0.5, 1.1, 0]}>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.42, 0.1, 0.5]} />
            <meshStandardMaterial color="#8a6a45" />
          </mesh>
          {[-0.1, 0.1].map((dx, j) => (
            <mesh key={j} position={[dx, 0.16, (j - 0.5) * 0.15]}>
              <sphereGeometry args={[0.1, 8, 6]} />
              <meshStandardMaterial color={FRUIT[(i * 2 + j) % FRUIT.length]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0.85, 1.9, 0.2]}>
        <boxGeometry args={[1.4, 0.3, 0.05]} />
        <meshStandardMaterial color="#2f6b4f" emissive="#3bb273" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}
