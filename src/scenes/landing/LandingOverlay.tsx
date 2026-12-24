import { useEffect, useState } from 'react';
import { useBrand } from '@/config/useBrand';
import { t } from '@/core/copy';
import { goToScene } from '@/core/sceneManager';
import { useGameStore } from '@/core/store';
import { Logo } from '@/ui/brand/Logo';
import { parseInvite } from './invite';
import './landing.css';

/** DOM layer of the landing screen: a funny line, one big button, an optional invite welcome. */
export default function LandingOverlay() {
  const { projectName, batchName } = useBrand();
  const invitedBy = useGameStore((s) => s.invitedBy);
  const transitioning = useGameStore((s) => s.transitioning);
  const setInvitedBy = useGameStore((s) => s.setInvitedBy);
  // One variant per visit, chosen once so it does not change on re-render.
  const [headline] = useState(() => t('journey.landing.headlines'));

  useEffect(() => {
    setInvitedBy(parseInvite(window.location.search));
  }, [setInvitedBy]);

  return (
    <main className="landing">
      <header className="landing-brand">
        <Logo size={26} />
        <span>{projectName}</span>
      </header>

      <section className="landing-hero">
        <p className="landing-eyebrow">
          {t('journey.landing.eyebrow', { batch: batchName.toUpperCase() })}
        </p>
        {invitedBy && (
          <p className="landing-invite" role="status">
            {t('journey.landing.invited', { name: invitedBy })}
          </p>
        )}
        <h1 className="landing-headline">{headline}</h1>
        <p className="landing-sub">{t('journey.landing.sub')}</p>
        <button
          type="button"
          className="landing-cta"
          autoFocus
          disabled={transitioning}
          onClick={() => void goToScene('stationPicker')}
        >
          {t('journey.landing.cta')}
          <span aria-hidden="true">→</span>
        </button>
        <p className="landing-hint">{t('journey.landing.hint')}</p>
      </section>

      <footer className="landing-footer">
        {t('journey.landing.footer', { batch: batchName })}
      </footer>
    </main>
  );
}
