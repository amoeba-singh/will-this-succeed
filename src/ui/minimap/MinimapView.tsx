import { useEffect, useMemo, useState } from 'react';
import type { MapDef } from '@/contracts';
import { t } from '@/core/copy';
import { getFloor, getScene } from '@/core/registry';
import { useGameStore } from '@/core/store';
import { fitMap, headingDegrees, project, wallRect } from './minimap';
import './minimap.css';

const BOX = { width: 188, height: 188 };

/** D-03 minimap: the active scene's MapDef, the player's arrow, and points of interest. Key M folds it. */
export function Minimap() {
  const scene = useGameStore((s) => s.scene);
  const floor = useGameStore((s) => s.floor);
  const position = useGameStore((s) => s.position);
  const rotationY = useGameStore((s) => s.rotationY);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target;
      if (el instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return;
      if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey && !e.altKey) setOpen((o) => !o);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const map: MapDef | undefined =
    scene === 'tower' ? getFloor(floor ?? 'G')?.map : getScene(scene)?.map;
  const fit = useMemo(() => (map ? fitMap(map.bounds, BOX) : undefined), [map]);
  if (!map || !fit) return null;

  if (!open) {
    return (
      <button type="button" className="minimap-fold" onClick={() => setOpen(true)}>
        {t('ui.minimap.show')} <kbd>M</kbd>
      </button>
    );
  }

  const [px, py] = project(fit, position[0], position[2]);
  return (
    <aside className="minimap" aria-label={t('ui.minimap.label')}>
      <svg width={fit.width} height={fit.height} viewBox={`0 0 ${fit.width} ${fit.height}`}>
        <rect width={fit.width} height={fit.height} className="minimap-floor" />
        {map.walls.map((w, i) => {
          const r = wallRect(fit, w);
          return <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} className="minimap-wall" />;
        })}
        {map.pois.map((p) => {
          const [x, y] = project(fit, p.position[0], p.position[2]);
          return (
            <circle key={p.id} cx={x} cy={y} r={4} className={`minimap-poi is-${p.kind}`}>
              <title>{p.label}</title>
            </circle>
          );
        })}
        <polygon
          points="0,7 -5,-5 5,-5"
          className="minimap-me"
          transform={`translate(${px} ${py}) rotate(${headingDegrees(rotationY)})`}
        />
      </svg>
      <button type="button" className="minimap-close" onClick={() => setOpen(false)}>
        {t('ui.minimap.hide')} <kbd>M</kbd>
      </button>
    </aside>
  );
}
