import { useState } from 'react';
import { t } from '@/core/copy';
import { DISMISS_KEY, isLikelyMobile } from './mobile';
import './mobile.css';

function shouldShow(): boolean {
  try {
    if (window.sessionStorage.getItem(DISMISS_KEY) === '1') return false;
  } catch {
    // Storage blocked: show the notice every time rather than never.
  }
  const coarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return isLikelyMobile({ width: window.innerWidth, coarsePointer });
}

/** Honest heads-up on phones: the world needs a keyboard and mouse. They may continue anyway. */
export function MobileNotice() {
  const [show, setShow] = useState(shouldShow);
  if (!show) return null;
  const dismiss = () => {
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
    setShow(false);
  };
  return (
    <div
      className="mobile-notice"
      role="dialog"
      aria-modal="true"
      aria-label={t('ui.mobile.title')}
    >
      <div className="mobile-card">
        <h2>{t('ui.mobile.title')}</h2>
        <p>{t('ui.mobile.body')}</p>
        <button type="button" autoFocus onClick={dismiss}>
          {t('ui.mobile.continue')}
        </button>
      </div>
    </div>
  );
}
