import { Suspense, useEffect, useState } from 'react';
import type { FloorId } from '@/contracts';
import { t } from '@/core/copy';
import { FLOOR_ORDER, floorLabel } from '@/core/floors';
import { getFloor } from '@/core/registry';
import { useGameStore } from '@/core/store';
import { roofUnlocked } from '@/ui/passport/passport';
import { goToFloor, isFloorAvailable } from './floorManager';
import { closeLift, useLiftState } from './liftUi';
import './tower.css';

const BANNER_MS = 2800;

/** DOM side of the tower shell: the active floor's own overlay, name banner, lift panel, ride caption. */
export default function TowerOverlay() {
  const floorId = useGameStore((s) => s.floor) ?? 'G';
  const FloorOverlay = getFloor(floorId)?.Overlay;
  return (
    <>
      <Suspense fallback={null}>{FloorOverlay ? <FloorOverlay key={floorId} /> : null}</Suspense>
      <Banner key={floorId} floor={floorId} />
      <LiftPanel />
      <RideCaption />
    </>
  );
}

function Banner({ floor }: { floor: FloorId }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const id = window.setTimeout(() => setVisible(false), BANNER_MS);
    return () => window.clearTimeout(id);
  }, []);
  if (!visible) return null;
  return (
    <p className="tower-banner" role="status">
      <span className="tower-banner-no">{floorLabel(floor)}</span>
      {t('tower.banner', { name: t(`tower.floors.${floor}`) })}
    </p>
  );
}

function LiftPanel() {
  const { open } = useLiftState();
  const current = useGameStore((s) => s.floor) ?? 'G';
  const stamps = useGameStore((s) => s.stamps);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') closeLift();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;
  const floors = [...FLOOR_ORDER].reverse();
  return (
    <div
      className="lift-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('tower.lift.title')}
    >
      <div className="lift-panel">
        <h2 className="lift-title">{t('tower.lift.title')}</h2>
        <ul className="lift-list">
          {floors.map((f) => {
            const locked = f === 'roof' && !roofUnlocked(stamps);
            const available = isFloorAvailable(f) && !locked;
            const here = f === current;
            const stamped = stamps.includes(f);
            return (
              <li key={f}>
                <button
                  type="button"
                  className={`lift-btn${stamped ? ' is-stamped' : ''}`}
                  disabled={!available || here}
                  autoFocus={here}
                  onClick={() => {
                    closeLift();
                    void goToFloor(f);
                  }}
                >
                  <span className="lift-no">{floorLabel(f)}</span>
                  <span className="lift-name">{t(`tower.floors.${f}`)}</span>
                  <span className="lift-note">
                    {here
                      ? t('tower.lift.here')
                      : locked
                        ? t('tower.lift.locked')
                        : !available
                          ? t('tower.lift.soon')
                          : stamped
                            ? t('tower.lift.stamped')
                            : ''}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" className="lift-close" onClick={closeLift}>
          {t('tower.lift.close')}
        </button>
      </div>
    </div>
  );
}

function RideCaption() {
  const { ride } = useLiftState();
  const [line] = useState(() => t('tower.lift.rideLines'));
  if (!ride) return null;
  return (
    <div className="lift-ride" role="status">
      <p className="lift-ride-floor">
        {t('tower.lift.arriving', {
          floor: floorLabel(ride),
          name: t(`tower.floors.${ride}`),
        })}
      </p>
      <p className="lift-ride-line">{line}</p>
    </div>
  );
}
