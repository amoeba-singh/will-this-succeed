import { Suspense, useEffect } from 'react';
import type { ActivityResult } from '@/contracts';
import { t } from '@/core/copy';
import { getActivity } from '@/core/registry';
import { useGameStore } from '@/core/store';
import { awardStamp } from '@/ui/passport/passport';
import { closeActivity } from './activity';
import './dialogs.css';

/** Renders the open ActivityModule above the canvas and applies its result (stamps). */
export function ActivityHost() {
  const id = useGameStore((s) => s.activeActivity);
  const module = id ? getActivity(id) : undefined;

  useEffect(() => {
    if (!id) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') closeActivity();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [id]);

  if (!id) return null;
  if (!module) {
    return (
      <div className="activity-host" role="dialog" aria-modal="true">
        <div className="activity-missing">
          <p>{t('ui.activity.missing')}</p>
          <button type="button" className="dialog-button" onClick={closeActivity}>
            {t('ui.activity.close')}
          </button>
        </div>
      </div>
    );
  }

  const Activity = module.Component;
  const onComplete = (result: ActivityResult) => {
    if (result.stamp) awardStamp(module.floor);
  };
  return (
    <div className="activity-host" role="dialog" aria-modal="true" aria-label={module.title}>
      <Suspense fallback={null}>
        <Activity onComplete={onComplete} onExit={closeActivity} />
      </Suspense>
    </div>
  );
}
