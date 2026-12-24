import { useEffect, useMemo } from 'react';
import { registerInteractable } from '@/core/interactables';
import { t } from '@/core/copy';
import { generateSeries, seriesForTrend } from '@/activities/charts/toolkit';
import { openActivityById } from '@/ui/dialogs/activity';
import { LiftDoor, Room } from '../../shell/FloorRoom';
import { DESKS, LIFT_X, SIZE, TABLE } from './layout';
import { PANTRY } from './layout';
import { Pantry } from '../../shell/Pantry';

const UP = '#3fa796';
const DOWN = '#e4572e';

/** Candles drawn as little boxes, so the wall is built from the same toolkit as the game. */
function CandleWall({
  seed,
  width,
  height,
  position,
}: {
  seed: number;
  width: number;
  height: number;
  position: [number, number, number];
}) {
  const candles = useMemo(() => {
    const series = [
      ...seriesForTrend('down', seed, 10, 100),
      ...generateSeries(seed + 1, 22, { start: 90, drift: 0.012, vol: 0.012 }),
    ];
    const hi = Math.max(...series.map((c) => c.h));
    const lo = Math.min(...series.map((c) => c.l));
    return { series, hi, lo };
  }, [seed]);
  const { series, hi, lo } = candles;
  const slot = width / series.length;
  const y = (v: number) => ((v - lo) / (hi - lo)) * height;
  return (
    <group position={position}>
      <mesh position={[0, height / 2, -0.06]}>
        <boxGeometry args={[width + 0.8, height + 0.8, 0.1]} />
        <meshStandardMaterial color="#0b1018" emissive="#0f1a2b" emissiveIntensity={0.9} />
      </mesh>
      {series.map((c, i) => {
        const up = c.c >= c.o;
        const top = y(Math.max(c.o, c.c));
        const bottom = y(Math.min(c.o, c.c));
        const colour = up ? UP : DOWN;
        const x = -width / 2 + slot * (i + 0.5);
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, (y(c.h) + y(c.l)) / 2, 0]}>
              <boxGeometry args={[0.05, Math.max(y(c.h) - y(c.l), 0.05), 0.05]} />
              <meshStandardMaterial color="#111" emissive={colour} emissiveIntensity={1.1} />
            </mesh>
            <mesh position={[0, (top + bottom) / 2, 0.03]}>
              <boxGeometry args={[slot * 0.6, Math.max(top - bottom, 0.05), 0.08]} />
              <meshStandardMaterial color="#111" emissive={colour} emissiveIntensity={1.3} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default function ChartAcademyScene() {
  useEffect(
    () =>
      registerInteractable({
        id: 'charts-table',
        position: [TABLE.x, 0, TABLE.z + 1.2],
        radius: 3,
        verb: t('charts.floor.verb'),
        label: t('charts.floor.label'),
        onInteract: () => openActivityById('charts'),
      }),
    [],
  );

  return (
    <>
      <color attach="background" args={['#0a0d14']} />
      <pointLight position={[0, 4.5, -4]} intensity={30} distance={18} color="#bcd4ff" />
      <Room size={SIZE} floorColor="#5a6577" wallColor="#3c4660" ceilingColor="#262e40" windows>
        <group position={[0, 0, SIZE.depth / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
          <LiftDoor position={[-LIFT_X, 0, 0]} />
        </group>

        {/* giant candle wall on the back wall */}
        <CandleWall seed={42} width={15} height={3.2} position={[0, 1.4, -SIZE.depth / 2 + 0.12]} />

        {/* the chart table, with a glowing slanted screen */}
        <mesh position={[TABLE.x, TABLE.h / 2, TABLE.z]}>
          <boxGeometry args={[TABLE.w, TABLE.h, TABLE.d]} />
          <meshStandardMaterial color="#2c3548" roughness={0.5} />
        </mesh>
        <mesh position={[TABLE.x, TABLE.h + 0.02, TABLE.z]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[TABLE.w - 0.4, 0.05, TABLE.d - 0.3]} />
          <meshStandardMaterial color="#101827" emissive="#2b6cb0" emissiveIntensity={1.1} />
        </mesh>

        {/* study desks with little monitors */}
        {DESKS.map(([x, z], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[2.2, 1.0, 1.1]} />
              <meshStandardMaterial color="#3a2f4d" />
            </mesh>
            <mesh position={[0, 1.35, -0.2]}>
              <boxGeometry args={[1.1, 0.7, 0.06]} />
              <meshStandardMaterial
                color="#111"
                emissive={i % 2 ? UP : '#4c8bf5'}
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        ))}
        <Pantry spot={PANTRY} />
      </Room>
    </>
  );
}
