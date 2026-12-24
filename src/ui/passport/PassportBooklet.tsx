import { useEffect } from 'react';
import { t } from '@/core/copy';
import { useGameStore } from '@/core/store';
import { useFreezeWhile } from '@/ui/help/modalFreeze';
import { floorLabel } from '@/core/floors';
import { useJournal } from '@/core/journal';
import { BINGO_IDS, QUESTS, bingoCount, questState } from '@/core/quests';
import { STAMP_FLOORS, stampProgress } from './passport';
import './passport.css';

/** The passport booklet modal (D-04). Opened from the HUD or with the P key. */
export function PassportBooklet() {
  const open = useGameStore((s) => s.passportOpen);
  const setOpen = useGameStore((s) => s.setPassportOpen);
  const stamps = useGameStore((s) => s.stamps);
  const journal = useJournal();
  useFreezeWhile(open);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (e.code === 'KeyP' && !useGameStore.getState().activeActivity) {
        useGameStore.getState().setPassportOpen(!useGameStore.getState().passportOpen);
      }
      if (e.code === 'Escape' && useGameStore.getState().passportOpen) {
        useGameStore.getState().setPassportOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!open) return null;
  const progress = stampProgress(stamps);
  return (
    <div
      className="passport-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('passport.title')}
    >
      <div className="passport">
        <h2 className="passport-title">{t('passport.title')}</h2>
        <p className="passport-sub">{t('passport.sub')}</p>
        <ul className="passport-grid">
          {STAMP_FLOORS.map((f) => {
            const got = stamps.includes(f);
            return (
              <li key={f} className={`passport-stamp${got ? ' is-got' : ''}`}>
                <span className="passport-floor">{floorLabel(f)}</span>
                <span className="passport-name">{t(`tower.floors.${f}`)}</span>
                <span className="passport-state">
                  {got ? t('passport.stamped') : t('passport.pending')}
                </span>
              </li>
            );
          })}
        </ul>
        <h3 className="passport-h">{t('passport.quests')}</h3>
        <ul className="passport-list">
          {QUESTS.map((q) => (
            <li key={q.id}>
              <span>{t(`quests.${q.id}.title`)}</span>
              <small>{t(`passport.state.${questState(journal, q.id)}`)}</small>
            </li>
          ))}
        </ul>
        <h3 className="passport-h">{t('passport.collectibles')}</h3>
        {journal.collectibles.length === 0 ? (
          <p className="passport-note">{t('passport.noCollectibles')}</p>
        ) : (
          <ul className="passport-list">
            {journal.collectibles.map((c) => (
              <li key={c}>
                <span>{t(`quests.collectibles.${c}.name`)}</span>
                <small>{t(`quests.collectibles.${c}.desc`)}</small>
              </li>
            ))}
          </ul>
        )}
        <h3 className="passport-h">{t('bingo.title')}</h3>
        <p className="passport-note">
          {t('bingo.sub')} {t('bingo.progress', { n: bingoCount(journal.eggs) })}
        </p>
        <ul className="bingo-grid">
          {BINGO_IDS.map((id) => {
            const got = journal.eggs.includes(id);
            return (
              <li key={id} className={`bingo-cell${got ? ' is-got' : ''}`}>
                {got ? t(`bingo.items.${id}`) : '?'}
              </li>
            );
          })}
        </ul>
        <p className="passport-progress">
          {t('passport.progress', { n: progress.have, total: progress.total })}
        </p>
        <p className="passport-note">
          {progress.complete ? t('passport.complete') : t('passport.incomplete')}
        </p>
        <button type="button" className="dialog-button" autoFocus onClick={() => setOpen(false)}>
          {t('passport.close')}
        </button>
      </div>
    </div>
  );
}
