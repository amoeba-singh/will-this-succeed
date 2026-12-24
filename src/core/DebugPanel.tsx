import { useEffect, useState } from 'react';
import { flags } from '@/config/flags';
import {
  formatClock,
  phaseOf,
  setClockPaused,
  setClockSpeed,
  setWorldHours,
  useWorldTime,
} from './clock';
import { FLOOR_ORDER } from './floors';
import { getFloor, getScene } from './registry';
import { ALL_SCENES, goToScene } from './sceneManager';
import { useGameStore } from './store';
import { enterTower, goToFloor } from '@/scenes/tower/shell/floorManager';
import { getPerf } from './perf';
import './debug.css';

/**
 * Developer-only panel (flags.debugPanel is true only in `npm run dev`).
 * Jump between scenes, scrub the world clock, watch FPS. Not user-facing, so its labels are
 * intentionally not in the copy files.
 */
function Fps() {
  const [fps, setFps] = useState(0);
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let id = 0;
    const loop = (now: number) => {
      frames++;
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
  const p = getPerf();
  return (
    <span className="debug-fps" data-calls={p.calls} data-tris={p.triangles}>
      {fps} fps · {p.calls} calls
    </span>
  );
}

export function DebugPanel() {
  // Collapsed by default so it never covers the page under test. Press ` (backtick) to toggle.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.key === '`' && !(target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const scene = useGameStore((s) => s.scene);
  const floor = useGameStore((s) => s.floor);
  const transitioning = useGameStore((s) => s.transitioning);
  const hours = useWorldTime();
  const speed = useGameStore((s) => s.clockSpeed);
  const paused = useGameStore((s) => s.clockPaused);

  return (
    <aside className="debug-panel" aria-label="Developer debug panel">
      <button type="button" className="debug-toggle" onClick={() => setOpen(!open)}>
        {open ? '▾' : '▸'} debug {flags.fpsOverlay && <Fps />}
      </button>
      {open && (
        <div className="debug-body">
          <div className="debug-group">
            <div className="debug-label">scene (dim = not built yet)</div>
            <div className="debug-row">
              {/* the roof is a tower floor: reach it with the floor row, which mounts the tower shell */}
              {ALL_SCENES.filter((id) => id !== 'roof').map((id) => (
                <button
                  key={id}
                  type="button"
                  data-scene={id}
                  className={`${id === scene ? 'is-active' : ''} ${getScene(id) ? '' : 'is-stub'}`}
                  disabled={transitioning}
                  onClick={() => void goToScene(id)}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>
          <div className="debug-group">
            <div className="debug-label">tower floor (dim = flag off or not built)</div>
            <div className="debug-row">
              {FLOOR_ORDER.map((f) => (
                <button
                  key={f}
                  type="button"
                  data-floor={f}
                  className={`${floor === f && scene === 'tower' ? 'is-active' : ''} ${flags.floors[f] && getFloor(f) ? '' : 'is-stub'}`}
                  disabled={transitioning || !flags.floors[f] || !getFloor(f)}
                  onClick={() =>
                    void (scene === 'tower'
                      ? goToFloor(f, { ride: false, spawn: 'spawn' })
                      : enterTower(f))
                  }
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="debug-group">
            <div className="debug-label">
              clock {formatClock(hours)} · {phaseOf(hours)}
            </div>
            <input
              type="range"
              min={0}
              max={24}
              step={0.05}
              value={hours}
              aria-label="World time in hours"
              onChange={(e) => setWorldHours(Number(e.target.value))}
            />
            <div className="debug-row">
              <button type="button" onClick={() => setClockPaused(!paused)}>
                {paused ? 'play' : 'pause'}
              </button>
              {[1, 10, 60, 300].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={s === speed ? 'is-active' : ''}
                  onClick={() => setClockSpeed(s)}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
