import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { setPerf } from './perf';

/** Samples renderer.info twice a second. Mounted only when the debug panel is on. */
export function PerfProbe() {
  const t = useRef(0);
  useFrame(({ gl }, dt) => {
    t.current += dt;
    if (t.current < 0.5) return;
    t.current = 0;
    const { render, memory } = gl.info;
    setPerf({
      calls: render.calls,
      triangles: render.triangles,
      geometries: memory.geometries,
      textures: memory.textures,
    });
  });
  return null;
}
