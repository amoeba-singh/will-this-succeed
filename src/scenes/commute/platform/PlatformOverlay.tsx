import { useEffect, useState } from 'react';
import { t } from '@/core/copy';
import { goToScene } from '@/core/sceneManager';
import { useGameStore } from '@/core/store';
import { findStation } from '@/scenes/stationPicker/stationData';
import { TRAIN_ARRIVE_SECONDS } from './timing';
import './platform.css';

const reduced = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** DOM layer of the platform: station sign, a funny announcement, and the "board" button. */
export default function PlatformOverlay() {
  const homeId = useGameStore((s) => s.homeStation);
  const commuteSeen = useGameStore((s) => s.commuteSeen);
  const transitioning = useGameStore((s) => s.transitioning);
  const station = findStation(homeId);
  const [arrived, setArrived] = useState(reduced);
  const [announcement] = useState(() => t('commute.platform.announcements'));
  const [platformNo] = useState(() => 1 + Math.floor(Math.random() * 4));

  useEffect(() => {
    if (arrived) return;
    const id = window.setTimeout(() => setArrived(true), (TRAIN_ARRIVE_SECONDS + 0.8) * 1000);
    return () => window.clearTimeout(id);
  }, [arrived]);

  return (
    <main className="platform-ui">
      <button
        type="button"
        className="platform-back"
        disabled={transitioning}
        onClick={() => void goToScene('avatar')}
      >
        {t('commute.platform.back')}
      </button>

      <div className="platform-sign" role="heading" aria-level={1}>
        <span className="platform-sign-name">
          {station ? station.name.replace(/\s*\(Line [^)]*\)$/, '') : 'Station'}
        </span>
        <span className="platform-sign-sub">
          {t('commute.platform.signSub', { n: platformNo })}
        </span>
      </div>

      <div className="platform-bottom">
        <p className="platform-announce" role="status">
          {arrived ? t('commute.platform.arrived') : announcement}
        </p>
        <div className="platform-actions">
          <button
            type="button"
            className="platform-cta"
            autoFocus
            disabled={!arrived || transitioning}
            onClick={() => void goToScene('train')}
          >
            {arrived ? t('commute.platform.board') : t('commute.platform.waiting')}
            <span aria-hidden="true">→</span>
          </button>
          {commuteSeen && (
            <button
              type="button"
              className="platform-skip"
              disabled={transitioning}
              onClick={() => void goToScene('district', { spawn: 'from-train' })}
            >
              {t('commute.platform.skip')}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
