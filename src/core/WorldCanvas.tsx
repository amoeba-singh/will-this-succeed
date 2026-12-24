import { Canvas } from '@react-three/fiber';
import { useEffect } from 'react';
import { flags } from '@/config/flags';
import { startClock } from './clock';
import { DebugPanel } from './DebugPanel';
import { PerfProbe } from './PerfProbe';
import { InteractPrompt } from './InteractPrompt';
import { FadeLayer, SceneContent, SceneErrorBoundary, SceneOverlay } from './SceneHost';
import { t } from './copy';
import { useGameStore } from './store';

/** Pixel-ratio ceiling for each quality setting. */
const DPR_MAX = { low: 1, med: 1.5, high: 2 } as const;

/**
 * The canvas shell. App.tsx mounts this and must not need editing.
 * Layers, bottom to top: Canvas (active scene's 3D) < scene overlay (DOM) < HUD < fade < debug.
 */
export function WorldCanvas() {
  const scene = useGameStore((s) => s.scene);
  const floor = useGameStore((s) => s.floor);
  const quality = useGameStore((s) => s.quality);

  useEffect(() => startClock(), []);

  return (
    <>
      <div className="world-canvas" role="img" aria-label={t('ui.sr.world')}>
        <SceneErrorBoundary resetKey={`${scene}:${floor ?? ''}`}>
          <Canvas
            camera={{ position: [0, 2, 6], fov: 55 }}
            dpr={[1, DPR_MAX[quality]]}
            gl={{ preserveDrawingBuffer: true }}
          >
            <SceneContent />
            {flags.debugPanel && <PerfProbe />}
          </Canvas>
        </SceneErrorBoundary>
      </div>
      <SceneOverlay />
      <InteractPrompt />
      <FadeLayer />
      {flags.debugPanel && <DebugPanel />}
    </>
  );
}
