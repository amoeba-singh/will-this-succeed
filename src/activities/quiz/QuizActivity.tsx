import { recordStats } from '@/ui/photo/runStats';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityProps, QuizQuestion } from '@/contracts';
import { t } from '@/core/copy';
import { emit } from '@/core/events';
import quizData from '@/data/quiz.json';
import {
  LIFELINES,
  RAPID_SECONDS,
  beginRound,
  buildRun,
  canUseLifeline,
  currentQuestion,
  currentRound,
  maxScore,
  next,
  rankFor,
  startSession,
  submit,
  totalQuestions,
  applyLifeline,
  type Session,
} from './engine';
import './quiz.css';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const pool = quizData as QuizQuestion[];

/** The Quiz Arena (C-04): intro, four rounds, lifelines, results. A full run grants the stamp. */
export default function QuizActivity({ onComplete, onExit }: ActivityProps) {
  const [session, setSession] = useState<Session | undefined>(undefined);
  const [anchor, setAnchor] = useState('');
  const [timeLeft, setTimeLeft] = useState(1);
  const completed = useRef(false);

  const start = () => {
    completed.current = false;
    setAnchor('');
    setSession(startSession(buildRun(pool)));
  };

  const question = session ? currentQuestion(session) : undefined;
  const round = session ? currentRound(session) : undefined;
  const isRapid = round?.id === 'rapid';

  const answer = useCallback((choice: number | null, fraction?: number) => {
    setSession((s) => {
      if (!s) return s;
      const after = submit(s, choice, fraction);
      if (after === s || !after.last) return s;
      const q = currentQuestion(s)!;
      if (after.last.correct) {
        emit({ type: 'quiz.correct' });
        const line =
          after.streak >= 3
            ? t('quiz.commentary.streak', { n: after.streak })
            : t('quiz.commentary.correct');
        setAnchor(line);
      } else {
        emit({ type: 'quiz.wrong' });
        setAnchor(
          `${after.last.timedOut ? t('quiz.commentary.timeout') : t('quiz.commentary.wrong')} ${q.wrongLine}`,
        );
      }
      return after;
    });
  }, []);

  // Rapid-fire countdown. Restarts for every rapid question.
  const rapidActive = session?.phase === 'question' && isRapid;
  const questionKey = session ? `${session.roundIndex}-${session.questionIndex}` : '';
  useEffect(() => {
    if (!rapidActive) return;
    const startedAt = performance.now();
    const id = window.setInterval(() => {
      const fraction = Math.max(0, 1 - (performance.now() - startedAt) / (RAPID_SECONDS * 1000));
      setTimeLeft(fraction);
      if (fraction <= 0) {
        window.clearInterval(id);
        answer(null, 0);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [rapidActive, questionKey, answer]);

  // Grant the stamp once, when the run finishes.
  useEffect(() => {
    if (session?.phase !== 'done' || completed.current) return;
    completed.current = true;
    const max = maxScore(session.rounds);
    const rank = rankFor(max === 0 ? 0 : session.score / max);
    recordStats({ quiz: { score: session.score, max } });
    onComplete({
      score: session.score,
      maxScore: max,
      stamp: true,
      takeaway: t('quiz.results.takeaway', { rank: t(`quiz.results.ranks.${rank}.name`) }),
    });
  }, [session, onComplete]);

  // Keyboard: 1-4 / A-D to answer, Enter or Space for the primary action.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!session) return;
      if (session.phase === 'question') {
        const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code);
        const letter = ['KeyA', 'KeyB', 'KeyC', 'KeyD'].indexOf(e.code);
        const choice = idx >= 0 ? idx : letter;
        if (choice >= 0) answer(choice, isRapid ? timeLeft : undefined);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, answer, isRapid, timeLeft]);

  const hints = session?.hints;
  const summary = useMemo(() => {
    if (!session || session.phase !== 'done') return undefined;
    const max = maxScore(session.rounds);
    const rank = rankFor(max === 0 ? 0 : session.score / max);
    return { max, rank, total: totalQuestions(session) };
  }, [session]);

  if (!session) {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t('quiz.intro.title')}</h2>
        <p className="quiz-sub">{t('quiz.intro.sub')}</p>
        <ul className="quiz-rules">
          {(['0', '1', '2', '3'] as const).map((i) => (
            <li key={i}>{t(`quiz.intro.rules.${i}`)}</li>
          ))}
        </ul>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={start}>
            {t('quiz.intro.start')}
          </button>
          <button type="button" className="quiz-ghost" onClick={onExit}>
            {t('quiz.intro.leave')}
          </button>
        </div>
      </div>
    );
  }

  if (session.phase === 'done' && summary) {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t('quiz.results.title')}</h2>
        <p className="quiz-score-big">
          {t('quiz.results.score', { score: session.score, max: summary.max })}
        </p>
        <p className="quiz-rank">{t(`quiz.results.ranks.${summary.rank}.name`)}</p>
        <p className="quiz-sub">{t(`quiz.results.ranks.${summary.rank}.line`)}</p>
        <p className="quiz-stats">
          {t('quiz.results.correct', { n: session.correctCount, total: summary.total })} ·{' '}
          {t('quiz.results.best', { n: session.bestStreak })}
        </p>
        <p className="quiz-stamp">{t('quiz.results.stamp')}</p>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={onExit}>
            {t('quiz.results.close')}
          </button>
        </div>
      </div>
    );
  }

  if (session.phase === 'roundIntro' && round) {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t(`quiz.rounds.${round.id}.name`)}</h2>
        <p className="quiz-sub">{t(`quiz.rounds.${round.id}.blurb`, { seconds: RAPID_SECONDS })}</p>
        <div className="quiz-actions">
          <button
            type="button"
            className="quiz-primary"
            autoFocus
            onClick={() => {
              setTimeLeft(1);
              setSession(beginRound(session));
            }}
          >
            {t('quiz.go')}
          </button>
        </div>
      </div>
    );
  }

  if (!question || !round) return null;
  const inFeedback = session.phase === 'feedback';
  const lastChoice = session.last?.choice;
  const questionNumber =
    session.rounds.slice(0, session.roundIndex).reduce((n, r) => n + r.questions.length, 0) +
    session.questionIndex +
    1;
  const isLast =
    session.roundIndex === session.rounds.length - 1 &&
    session.questionIndex === round.questions.length - 1;

  return (
    <div className="quiz-card quiz-card-wide">
      <header className="quiz-head">
        <span className="quiz-round">{t(`quiz.rounds.${round.id}.name`)}</span>
        <span>{t('quiz.question', { n: questionNumber, total: totalQuestions(session) })}</span>
        <span className="quiz-score">{t('quiz.score', { score: session.score })}</span>
        {session.streak >= 2 && (
          <span className="quiz-streak">{t('quiz.streak', { n: session.streak })}</span>
        )}
        <button type="button" className="quiz-ghost quiz-leave" onClick={onExit}>
          {t('quiz.intro.leave')}
        </button>
      </header>

      {isRapid && !inFeedback && (
        <div
          className="quiz-timer"
          aria-label={t('quiz.timeLeft', { s: Math.ceil(timeLeft * RAPID_SECONDS) })}
        >
          <div className="quiz-timer-fill" style={{ width: `${timeLeft * 100}%` }} />
        </div>
      )}

      <h2 className="quiz-question">{question.text}</h2>

      <ul className="quiz-options">
        {question.options.map((option, i) => {
          const removed = hints?.removed.includes(i) ?? false;
          const isAnswer = i === question.answerIndex;
          const state = inFeedback
            ? isAnswer
              ? ' is-right'
              : i === lastChoice
                ? ' is-wrong'
                : ''
            : '';
          return (
            <li key={i}>
              <button
                type="button"
                className={`quiz-option${state}${removed ? ' is-removed' : ''}`}
                disabled={removed || inFeedback}
                onClick={() => answer(i, isRapid ? timeLeft : undefined)}
              >
                <span className="quiz-letter">{LETTERS[i]}</span>
                <span className="quiz-option-text">
                  {removed ? t('quiz.commentary.removed') : option}
                </span>
                {hints?.poll && !removed && (
                  <span className="quiz-poll" style={{ ['--pct' as string]: `${hints.poll[i]}%` }}>
                    {hints.poll[i]}%
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {hints?.phone && (
        <p className="quiz-phone">
          <strong>{t('quiz.phoneFrom')}:</strong>{' '}
          {t(`quiz.phone.${hints.phone.confidence}`, {
            answer: `${LETTERS[hints.phone.guess]}) ${question.options[hints.phone.guess]}`,
          })}
        </p>
      )}

      {!inFeedback && !isRapid && (
        <div className="quiz-lifelines" role="group" aria-label={t('quiz.lifelines.label')}>
          {LIFELINES.map((kind) => (
            <button
              key={kind}
              type="button"
              className="quiz-lifeline"
              disabled={!canUseLifeline(session, kind)}
              onClick={() => setSession((s) => (s ? applyLifeline(s, kind) : s))}
            >
              {t(`quiz.lifelines.${kind}`)}
              {session.usedLifelines[kind] ? ` · ${t('quiz.lifelines.used')}` : ''}
            </button>
          ))}
        </div>
      )}

      {inFeedback && (
        <div className="quiz-feedback" role="status">
          <p className="quiz-anchor">
            <strong>{t('quiz.host')}:</strong> {anchor}
          </p>
          <p className="quiz-explain">
            {t('quiz.commentary.answerWas', {
              answer: `${LETTERS[question.answerIndex]}) ${question.options[question.answerIndex]}`,
            })}
            . {question.explanation}
          </p>
          <button
            type="button"
            className="quiz-primary"
            autoFocus
            onClick={() => {
              setTimeLeft(1);
              setSession(next(session));
            }}
          >
            {isLast ? t('quiz.finish') : t('quiz.next')}
          </button>
        </div>
      )}
    </div>
  );
}
