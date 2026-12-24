import { useEffect, useRef, useState } from 'react';
import { copy, t } from '@/core/copy';
import { useGameStore } from '@/core/store';
import type { Quality } from '@/core/store/ui';
import { hotkeyAllowed, useFreezeWhile } from './modalFreeze';
import { resetProgress } from './resetProgress';
import './help.css';

const QUALITIES: Quality[] = ['low', 'med', 'high'];

/** D-05 help and settings. Key H or ? opens it, Esc closes it. */
export function HelpPanel() {
  const open = useGameStore((s) => s.helpOpen);
  useFreezeWhile(open);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useGameStore.getState();
      if (e.code === 'Escape' && s.helpOpen) {
        s.setHelpOpen(false);
        return;
      }
      if (!hotkeyAllowed(e)) return;
      const wants = e.code === 'KeyH' || e.key === '?';
      if (!wants || s.activeActivity || s.passportOpen || s.photoMode) return;
      s.setHelpOpen(!s.helpOpen);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return open ? <HelpBody /> : null;
}

/** Mounted only while open, so its confirm state resets every time. */
function HelpBody() {
  const setOpen = useGameStore((s) => s.setHelpOpen);
  const quality = useGameStore((s) => s.quality);
  const setQuality = useGameStore((s) => s.setQuality);
  const raining = useGameStore((s) => s.raining);
  const setRaining = useGameStore((s) => s.setRaining);
  const [confirming, setConfirming] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.focus();
  }, []);
  const rows = copy.all('help.controls.rows').map((r) => r.split(' | ') as [string, string]);
  const tips = copy.all('help.tips.rows');
  const doReset = () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    resetProgress(typeof localStorage === 'undefined' ? undefined : localStorage);
    window.location.reload();
  };

  return (
    <div className="help-backdrop" role="dialog" aria-modal="true" aria-label={t('help.title')}>
      <div className="help-panel" ref={panel} tabIndex={-1}>
        <h2 className="help-title">{t('help.title')}</h2>
        <section>
          <h3>{t('help.controls.title')}</h3>
          <dl className="help-keys">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>
                  <kbd>{k}</kbd>
                </dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h3>{t('help.tips.title')}</h3>
          <ul>
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>{t('help.settings.title')}</h3>
          <div role="radiogroup" aria-label={t('help.settings.quality')} className="help-quality">
            {QUALITIES.map((q) => (
              <button
                key={q}
                type="button"
                role="radio"
                aria-checked={quality === q}
                className={quality === q ? 'is-on' : ''}
                onClick={() => setQuality(q)}
              >
                {t(`help.settings.${q}`)}
              </button>
            ))}
          </div>
          <p className="help-hint">{t('help.settings.qualityHint')}</p>
          <label className="help-toggle">
            <input
              type="checkbox"
              checked={raining}
              onChange={(e) => setRaining(e.target.checked)}
            />{' '}
            {t('help.settings.rain')}
          </label>
          <button type="button" className="help-danger" onClick={doReset}>
            {confirming ? t('help.settings.resetConfirm') : t('help.settings.reset')}
          </button>
          <p className="help-hint">{t('help.settings.resetHint')}</p>
        </section>
        <section>
          <h3>{t('ui.about.title')}</h3>
          <p className="help-hint">{t('ui.about.body')}</p>
          <p className="help-hint">{t('ui.about.privacy')}</p>
        </section>
        <button type="button" className="help-close" onClick={() => setOpen(false)}>
          {t('help.settings.done')}
        </button>
      </div>
    </div>
  );
}
