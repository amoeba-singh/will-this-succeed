import { useEffect, useState } from 'react';
import { t } from '@/core/copy';
import {
  ROUNDS,
  SECONDS,
  buildRounds,
  formatTicket,
  maxScore,
  scoreAnswer,
  type FatFingerRound,
} from './fatFinger';

interface GameProps {
  onDone: (score: number, max: number, line: string) => void;
  onBack: () => void;
}

type Phase = 'question' | 'feedback' | 'done';

/** Fat Finger: eight tickets, eight seconds each. */
export function FatFinger({ onDone, onBack }: GameProps) {
  const [rounds] = useState<FatFingerRound[]>(() =>
    buildRounds(Math.floor(Math.random() * 1_000_000_000)),
  );
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('question');
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | undefined>(undefined);
  const [line, setLine] = useState('');
  const [deadline, setDeadline] = useState(() => Date.now() + SECONDS * 1000);
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState('');

  const round = rounds[index]!;
  const secondsLeft = Math.max(0, Math.ceil((deadline - now) / 1000));

  const settle = (choice: number | undefined) => {
    if (phase !== 'question') return;
    const left = Math.max(0, (deadline - Date.now()) / 1000);
    const right = choice === round.correct;
    setPicked(choice);
    setScore((s) => s + scoreAnswer(right, left));
    setLine(
      choice === undefined
        ? t('chaos.fat.timeout')
        : right
          ? t('chaos.fat.right')
          : t('chaos.fat.wrong'),
    );
    setPhase('feedback');
  };

  // The countdown ticks in an interval callback; running out of time settles the round.
  useEffect(() => {
    if (phase !== 'question') return;
    const id = window.setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= deadline) settle(undefined);
    }, 200);
    return () => window.clearInterval(id);
    // settle closes over the current round and deadline; they change together with this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, deadline, index]);

  const next = () => {
    if (index + 1 >= rounds.length) {
      const max = maxScore();
      const ratio = score / max;
      const line = t(`chaos.fat.tiers.${ratio >= 0.7 ? 'high' : ratio >= 0.35 ? 'mid' : 'low'}`);
      setResult(line);
      setPhase('done');
      onDone(score, max, line);
      return;
    }
    setIndex(index + 1);
    setPicked(undefined);
    setDeadline(Date.now() + SECONDS * 1000);
    setNow(Date.now());
    setPhase('question');
  };

  if (phase === 'done') {
    const max = maxScore();
    return (
      <div>
        <h2 className="quiz-question">{t('chaos.fat.title')}</h2>
        <p className="quiz-score-big">
          {t('chaos.fat.score', { score })} / {max}
        </p>
        <p className="quiz-explain">{result}</p>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={onBack}>
            {t('chaos.hub.back')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className="quiz-head">
        <span className="quiz-round">{t('chaos.fat.title')}</span>
        <span>{t('chaos.fat.round', { n: index + 1, total: ROUNDS })}</span>
        <span className="quiz-score">{t('chaos.fat.score', { score })}</span>
        <span className="chaos-timer">{t('chaos.fat.time', { n: secondsLeft })}</span>
      </header>
      <h2 className="quiz-question">
        {t('chaos.fat.sub', { intent: formatTicket(round.intent) })}
      </h2>
      <ul className="quiz-options">
        {round.tickets.map((ticket, i) => {
          const state =
            phase === 'feedback'
              ? i === round.correct
                ? ' is-right'
                : i === picked
                  ? ' is-wrong'
                  : ''
              : '';
          return (
            <li key={i}>
              <button
                type="button"
                className={`quiz-option${state}`}
                disabled={phase === 'feedback'}
                onClick={() => settle(i)}
              >
                <span className="quiz-letter">{'ABC'[i]}</span>
                <span className="quiz-option-text chaos-mono">{formatTicket(ticket)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {phase === 'feedback' && (
        <div className="quiz-feedback" role="status">
          <p className="quiz-anchor">{line}</p>
          <p className="quiz-explain">
            {round.slips.map((s) => t(`chaos.fat.slips.${s}`)).join(' ')}
          </p>
          <button type="button" className="quiz-primary" autoFocus onClick={next}>
            {index + 1 >= rounds.length ? t('chaos.fat.finish') : t('chaos.fat.next')}
          </button>
        </div>
      )}
    </div>
  );
}
