import { useEffect, useMemo, useRef, useState } from 'react';
import { copy, t } from '@/core/copy';
import { emit } from '@/core/events';
import { goToScene } from '@/core/sceneManager';
import { useGameStore } from '@/core/store';
import { findStation, rideSeconds } from '@/scenes/stationPicker/stationData';
import { buildRoute } from '../route';
import { useRideStatus } from '../rideClock';
import './train.css';

const CAPTION_EVERY_MS = 7000;
const ARRIVAL_HOLD_MS = 2600;

/** DOM layer of the ride: next stop, progress, commuter captions, arrival, skip. */
export default function TrainOverlay() {
  const homeId = useGameStore((s) => s.homeStation);
  const commuteSeen = useGameStore((s) => s.commuteSeen);
  const setCommuteSeen = useGameStore((s) => s.setCommuteSeen);
  const transitioning = useGameStore((s) => s.transitioning);

  const station = useMemo(() => findStation(homeId) ?? findStation('western-borivali'), [homeId]);
  const route = useMemo(() => (station ? buildRoute(station) : undefined), [station]);
  const status = useRideStatus();

  const pool = useMemo(
    () => copy.all(route?.road ? 'commute.ride.roadCaptions' : 'commute.ride.captions'),
    [route],
  );
  const [captionIndex, setCaptionIndex] = useState(() => Math.floor(Math.random() * 1000));
  useEffect(() => {
    const id = window.setInterval(() => setCaptionIndex((i) => i + 1), CAPTION_EVERY_MS);
    return () => window.clearInterval(id);
  }, []);

  const arrivedOnce = useRef(false);
  useEffect(() => {
    if (!status.done || arrivedOnce.current) return;
    arrivedOnce.current = true;
    setCommuteSeen(true);
    emit({ type: 'train.arrived', station: 'Goregaon' });
    const id = window.setTimeout(
      () => void goToScene('district', { spawn: 'from-train' }),
      ARRIVAL_HOLD_MS,
    );
    return () => window.clearTimeout(id);
  }, [status.done, setCommuteSeen]);

  if (!station || !route) return null;

  const stops = route.stops;
  const seconds = rideSeconds(station);
  const nextName = stops[status.nextIndex] ?? 'Goregaon';
  const currentName = stops[status.stopIndex] ?? stops[0]!;
  const atChange =
    route.change !== undefined && status.halted && status.stopIndex === route.change.afterIndex;
  const caption = pool.length > 0 ? pool[captionIndex % pool.length] : '';
  const left = Math.max(0, stops.length - 1 - status.stopIndex);

  return (
    <main className="train-ui" aria-live="polite">
      <header className="train-top">
        <div className="train-next">
          <span className="train-next-label">
            {status.done
              ? t('commute.ride.arriving')
              : status.halted
                ? t('commute.ride.at', { station: currentName })
                : t('commute.ride.next', { station: nextName })}
          </span>
          {!status.done && (
            <span className="train-next-sub">{t('commute.ride.stopsLeft', { n: left })}</span>
          )}
        </div>
        <div
          className="train-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(status.progress * 100)}
        >
          <div className="train-progress-fill" style={{ width: `${status.progress * 100}%` }} />
        </div>
        {commuteSeen && !status.done && (
          <button
            type="button"
            className="train-skip"
            disabled={transitioning}
            onClick={() => void goToScene('district', { spawn: 'from-train' })}
          >
            {t('commute.ride.skip')}
          </button>
        )}
      </header>

      {atChange && route.change && (
        <p className="train-banner" role="status">
          <strong>{t('commute.ride.changeBanner', { station: route.change.at })}</strong>
          <span>{t('commute.ride.change', { station: route.change.at })}</span>
        </p>
      )}

      {status.done && (
        <p className="train-banner train-banner-arrive" role="status">
          <strong>Goregaon</strong>
          <span>{t('commute.ride.gap')}</span>
        </p>
      )}

      <footer className="train-bottom">
        {!status.done && caption && (
          <p key={captionIndex} className="train-caption">
            {caption}
          </p>
        )}
        <p className="train-note">
          {route.road
            ? t('commute.ride.roadCompressed', { seconds })
            : t('commute.ride.compressed', { minutes: station.rideMinutesToGoregaon, seconds })}
        </p>
      </footer>
    </main>
  );
}
