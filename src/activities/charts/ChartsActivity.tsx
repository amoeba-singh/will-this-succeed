import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '@/contracts';
import { t } from '@/core/copy';
import { CandleChart } from './CandleChart';
import {
  answer as submitAnswer,
  buildChallenges,
  current,
  maxScore,
  next,
  rankFor,
  startSession,
  type Session,
} from './engine';
import '../quiz/quiz.css';
import './charts.css';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

/** Chart Academy (C-06): twelve challenges on simulated charts. A full run grants the stamp. */
export default function ChartsActivity({ onComplete, onExit }: ActivityProps) {
  const [session, setSession] = useState<Session | undefined>(undefined);
  const [line, setLine] = useState('');
  const completed = useRef(false);

  const start = () => {
    completed.current = false;
    setSession(startSession(buildChallenges(Math.floor(Math.random() * 1_000_000_000))));
  };

  const challenge = session ? current(session) : undefined;

  const choose = useCallback(
    (choice: number) => {
      if (!session || session.phase !== 'question') return;
      const after = submitAnswer(session, choice);
      if (after === session) return;
      setLine(after.last?.correct ? t('charts.feedback.correct') : t('charts.feedback.wrong'));
      setSession(after);
    },
    [session],
  );

  // Keyboard: 1-4 / A-D answer during a question.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const digit = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code);
      const letter = ['KeyA', 'KeyB', 'KeyC', 'KeyD'].indexOf(e.code);
      const choice = digit >= 0 ? digit : letter;
      if (choice >= 0) choose(choice);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose]);

  const summary = useMemo(() => {
    if (!session || session.phase !== 'done') return undefined;
    const max = maxScore(session.challenges);
    return { max, rank: rankFor(max === 0 ? 0 : session.score / max) };
  }, [session]);

  useEffect(() => {
    if (!session || !summary || completed.current) return;
    completed.current = true;
    onComplete({
      score: session.score,
      maxScore: summary.max,
      stamp: true,
      takeaway: t('charts.results.takeaway', {
        rank: t(`charts.results.ranks.${summary.rank}.name`),
      }),
    });
  }, [session, summary, onComplete]);

  if (!session) {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t('charts.intro.title')}</h2>
        <p className="quiz-sub">{t('charts.intro.sub')}</p>
        <ul className="quiz-rules">
          {(['0', '1', '2', '3'] as const).map((i) => (
            <li key={i}>{t(`charts.intro.rules.${i}`)}</li>
          ))}
        </ul>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={start}>
            {t('charts.intro.start')}
          </button>
          <button type="button" className="quiz-ghost" onClick={onExit}>
            {t('charts.intro.leave')}
          </button>
        </div>
      </div>
    );
  }

  if (session.phase === 'done' && summary) {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t('charts.results.title')}</h2>
        <p className="quiz-score-big">
          {t('charts.results.score', { score: session.score, max: summary.max })}
        </p>
        <p className="quiz-rank">{t(`charts.results.ranks.${summary.rank}.name`)}</p>
        <p className="quiz-sub">{t(`charts.results.ranks.${summary.rank}.line`)}</p>
        <p className="quiz-stats">
          {t('charts.results.correct', {
            n: session.correctCount,
            total: session.challenges.length,
          })}{' '}
          · {t('charts.results.best', { n: session.bestStreak })}
        </p>
        <p className="quiz-stamp">{t('charts.results.stamp')}</p>
        <p className="quiz-sub">{t('charts.results.disclaimer')}</p>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={onExit}>
            {t('charts.results.close')}
          </button>
        </div>
      </div>
    );
  }

  if (!challenge) return null;
  const inFeedback = session.phase === 'feedback';
  const isLast = session.index === session.challenges.length - 1;
  const answerLabel = t(`charts.options.${challenge.options[challenge.correct]!}`);

  return (
    <div className="quiz-card quiz-card-wide">
      <header className="quiz-head">
        <span className="quiz-round">{t(`charts.kinds.${challenge.kind}.name`)}</span>
        <span>
          {t('charts.progress', { n: session.index + 1, total: session.challenges.length })}
        </span>
        <span className="quiz-score">{t('charts.score', { score: session.score })}</span>
        {session.streak >= 2 && (
          <span className="quiz-streak">{t('charts.streak', { n: session.streak })}</span>
        )}
        <button type="button" className="quiz-ghost quiz-leave" onClick={onExit}>
          {t('charts.intro.leave')}
        </button>
      </header>

      <h2 className="quiz-question">{t(`charts.kinds.${challenge.kind}.ask`)}</h2>

      <CandleChart
        candles={challenge.candles}
        reveal={inFeedback ? challenge.reveal : []}
        smaWindow={challenge.kind === 'trend' ? 5 : undefined}
        highlightLast={challenge.kind === 'pattern' ? 2 : 0}
        label={t('charts.chartLabel', { n: challenge.candles.length })}
      />

      <ul className="quiz-options">
        {challenge.options.map((option, i) => {
          const state = inFeedback
            ? i === challenge.correct
              ? ' is-right'
              : i === session.last?.choice
                ? ' is-wrong'
                : ''
            : '';
          return (
            <li key={option}>
              <button
                type="button"
                className={`quiz-option${state}`}
                disabled={inFeedback}
                onClick={() => choose(i)}
              >
                <span className="quiz-letter">{LETTERS[i]}</span>
                <span className="quiz-option-text">{t(`charts.options.${option}`)}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {inFeedback && (
        <div className="quiz-feedback" role="status">
          <p className="quiz-anchor">{line}</p>
          <p className="quiz-explain">
            {t('charts.feedback.answerWas', { answer: answerLabel })}.{' '}
            {t(`charts.explain.${challenge.topic}`)}
            {challenge.reveal.length > 0 ? ` ${t('charts.revealNote')}` : ''}
          </p>
          <button
            type="button"
            className="quiz-primary"
            autoFocus
            onClick={() => setSession(next(session))}
          >
            {isLast ? t('charts.finish') : t('charts.next')}
          </button>
        </div>
      )}
    </div>
  );
}
