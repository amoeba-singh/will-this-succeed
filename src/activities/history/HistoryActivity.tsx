import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '@/contracts';
import { t } from '@/core/copy';
import { ERAS, EVENTS_PER_ERA, allDone, isRightAnswer, normalise, type EraData } from './engine';
import '../quiz/quiz.css';
import '../fno/fno.css';
import '../risk/risk.css';
import '../chaos/chaos.css';
import './history.css';

function Spark({ era, upTo }: { era: EraData; upTo: number }) {
  const pts = normalise(era.spark);
  const W = 520;
  const H = 120;
  const shown = Math.max(2, Math.ceil(((upTo + 1) / EVENTS_PER_ERA) * pts.length));
  const points = pts
    .slice(0, shown)
    .map((v, i) => `${14 + (i / (pts.length - 1)) * (W - 28)},${H - 14 - v * (H - 28)}`)
    .join(' ');
  return (
    <svg
      className="risk-chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={t(`history.eras.${era.id}.spark`)}
    >
      <polyline className="risk-line" points={points} />
    </svg>
  );
}

/** History Gallery (C-07): three eras, each a four-event timeline plus one check question. */
export default function HistoryActivity({ onComplete, onExit }: ActivityProps) {
  const [started, setStarted] = useState(false);
  const [era, setEra] = useState<EraData | undefined>(undefined);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | undefined>(undefined);
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());
  const completed = useRef(false);

  const finished = allDone(done);
  useEffect(() => {
    if (!finished || completed.current) return;
    completed.current = true;
    onComplete({
      score: ERAS.length,
      maxScore: ERAS.length,
      stamp: true,
      takeaway: t('history.eras.e2020.lesson'),
    });
  }, [finished, onComplete]);

  if (!started) {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t('history.intro.title')}</h2>
        <p className="fno-sim">{t('history.note')}</p>
        <p className="quiz-sub">{t('history.intro.sub')}</p>
        <ul className="quiz-rules">
          {(['0', '1'] as const).map((i) => (
            <li key={i}>{t(`history.intro.rules.${i}`)}</li>
          ))}
        </ul>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={() => setStarted(true)}>
            {t('history.intro.start')}
          </button>
          <button type="button" className="quiz-ghost" onClick={onExit}>
            {t('history.intro.leave')}
          </button>
        </div>
      </div>
    );
  }

  if (!era) {
    return (
      <div className="quiz-card quiz-card-wide">
        <header className="quiz-head">
          <span className="quiz-round">{t('history.title')}</span>
          <button type="button" className="quiz-ghost quiz-leave" onClick={onExit}>
            {t('history.intro.leave')}
          </button>
        </header>
        <h2 className="quiz-question">{t('history.hub.title')}</h2>
        <ul className="chaos-hub">
          {ERAS.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                className="fno-choice chaos-card"
                onClick={() => {
                  setEra(e);
                  setStep(0);
                  setPicked(undefined);
                }}
              >
                <strong>
                  {t(`history.eras.${e.id}.year`)} · {t(`history.eras.${e.id}.title`)}
                  {done.has(e.id) ? ` ✓ ${t('history.hub.done')}` : ''}
                </strong>
                <span>{t(`history.eras.${e.id}.blurb`)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="quiz-sub">{t('history.note')}</p>
        {finished && (
          <p className="quiz-stamp">
            {t('history.complete.line')} {t('history.complete.stamp')}
          </p>
        )}
      </div>
    );
  }

  const base = `history.eras.${era.id}`;
  const inQuestion = step >= EVENTS_PER_ERA;
  const right = picked !== undefined && isRightAnswer(era, picked);

  return (
    <div className="quiz-card quiz-card-wide">
      <header className="quiz-head">
        <span className="quiz-round">
          {t(`${base}.year`)} · {t(`${base}.title`)}
        </span>
        <button type="button" className="quiz-ghost quiz-leave" onClick={() => setEra(undefined)}>
          {t('history.hub.back')}
        </button>
      </header>
      <Spark era={era} upTo={Math.min(step, EVENTS_PER_ERA - 1)} />
      <p className="quiz-sub">{t(`${base}.spark`)}</p>

      {!inQuestion ? (
        <>
          <p className="fno-sim">
            {t('history.era.step', { n: step + 1, total: EVENTS_PER_ERA })} ·{' '}
            {t(`${base}.events.${step}.when`)}
          </p>
          <p className="chaos-headline">{t(`${base}.events.${step}.text`)}</p>
          <div className="quiz-actions">
            <button
              type="button"
              className="quiz-primary"
              autoFocus
              onClick={() => setStep(step + 1)}
            >
              {t('history.era.next')}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="quiz-explain risk-takeaway">
            <strong>{t('history.era.lesson')}:</strong> {t(`${base}.lesson`)}
          </p>
          <h2 className="quiz-question">
            {t('history.era.ask')}: {t(`${base}.question`)}
          </h2>
          <ul className="quiz-options">
            {(['0', '1', '2'] as const).map((i, idx) => {
              const state =
                picked === undefined
                  ? ''
                  : isRightAnswer(era, idx)
                    ? ' is-right'
                    : picked === idx
                      ? ' is-wrong'
                      : '';
              return (
                <li key={i}>
                  <button
                    type="button"
                    className={`quiz-option${state}`}
                    disabled={right}
                    onClick={() => setPicked(idx)}
                  >
                    <span className="quiz-letter">{'ABC'[idx]}</span>
                    <span className="quiz-option-text">{t(`${base}.options.${i}`)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {picked !== undefined && (
            <div className="quiz-feedback" role="status">
              <p className="quiz-anchor">
                {right ? t('history.era.right') : t('history.era.wrong')}
              </p>
              {right ? (
                <button
                  type="button"
                  className="quiz-primary"
                  autoFocus
                  onClick={() => {
                    setDone((d) => new Set(d).add(era.id));
                    setEra(undefined);
                  }}
                >
                  {t('history.era.finish')}
                </button>
              ) : (
                <button
                  type="button"
                  className="quiz-primary"
                  autoFocus
                  onClick={() => setPicked(undefined)}
                >
                  {t('history.era.retry')}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
