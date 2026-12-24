import { useEffect, useState } from 'react';
import { t } from '@/core/copy';
import { useGameStore } from '@/core/store';
import { DOOR_POSITION } from './layout';
import './district.css';

const CONTROLS_HINT_MS = 14000;

/** DOM layer of the district: a short controls hint and the distance to the tower door. */
export default function DistrictOverlay() {
  const position = useGameStore((s) => s.position);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    const id = window.setTimeout(() => setShowControls(false), CONTROLS_HINT_MS);
    return () => window.clearTimeout(id);
  }, []);

  const metres = Math.round(
    Math.hypot(position[0] - DOOR_POSITION[0], position[2] - DOOR_POSITION[2]),
  );
  const near = metres <= 7;

  return (
    <div className="district-ui">
      <p className="district-goal" role="status">
        {near ? t('district.hint.arrived') : t('district.hint.tower', { metres })}
      </p>
      {showControls && (
        <p className="district-controls">
          <span>{t('district.hint.follow')}</span>
          <span>{t('district.hint.controls')}</span>
        </p>
      )}
    </div>
  );
}
