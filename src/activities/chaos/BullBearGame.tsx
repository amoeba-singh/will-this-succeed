import { useEffect, useRef, useState } from 'react';
import { t } from '@/core/copy';
import { rng } from '../charts/toolkit';
import {
  TICKS,
  TICK_MS,
  finished,
  playerScore,
  startTug,
  stepTug,
  tierFor,
  type Tug,
} from './bullBear';

interface GameProps {
  onDone: (score: number, max: number, line: string) => void;
  onBack: () => void;
}

type Phase = 'pick' | 'play' | 'done';

/** Bull vs Bear: twelve seconds of button mashing. */
export function BullBear({ onDone, onBack }: GameProps) {
  const [phase, setPhase] = useState<Phase>('pick');
  const [side, setSide] = useState<'bull' | 'bear'>('bull');
  const [tug, setTug] = useState<Tug>(startTug);
  const [line, setLine] = useState('');
  const presses = useRef(0);
  const random = useRef(rng(1));
  const sideRef = useRef(side);
  const startedAt = useRef(0);
  const tugRef = useRef<Tug>(startTug());

  const begin = (chosen: 'bull' | 'bear') => {
    sideRef.current = chosen;
    random.current = rng(Math.floor(Math.random() * 1_000_000_000));
    presses.current = 0;
    startedAt.current = Date.now();
    tugRef.current = startTug();
    setSide(chosen);
    setTug(startTug());
    setPhase('play');
  };

  const push = () => {
    if (phase === 'play') presses.current += 1;
  };

  useEffect(() => {
    if (phase !== 'play') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        presses.current += 1;
      }
    };
    window.addEventListener('keydown', onKey);
    const id = window.setInterval(() => {
      // Run every tick that is due by the wall clock, so a slow frame never stretches the round.
      const due = Math.min(TICKS, Math.floor((Date.now() - startedAt.current) / TICK_MS));
      let next = tugRef.current;
      let used = presses.current;
      presses.current = 0;
      while (next.tick < due && !finished(next)) {
        next = stepTug(next, used, sideRef.current, random.current);
        used = 0;
      }
      tugRef.current = next;
      setTug(next);
      if (finished(next)) {
        window.clearInterval(id);
        const score = playerScore(next, sideRef.current);
        const result = t(`chaos.bull.tiers.${tierFor(score)}`);
        setLine(result);
        setPhase('done');
        onDone(score, 100, result);
      }
    }, TICK_MS);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearInterval(id);
    };
    // onDone is stable for the life of the hub; the effect must only restart with the phase.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === 'pick') {
    return (
      <div>
        <h2 className="quiz-question">{t('chaos.bull.title')}</h2>
        <p className="quiz-sub">{t('chaos.bull.sub')}</p>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={() => begin('bull')}>
            {t('chaos.bull.bull')}
          </button>
          <button type="button" className="quiz-primary" onClick={() => begin('bear')}>
            {t('chaos.bull.bear')}
          </button>
          <button type="button" className="quiz-ghost" onClick={onBack}>
            {t('chaos.hub.back')}
          </button>
        </div>
      </div>
    );
  }

  const mine = playerScore(tug, side);
  if (phase === 'done') {
    return (
      <div>
        <h2 className="quiz-question">{t('chaos.bull.title')}</h2>
        <p className="quiz-score-big">{t('chaos.bull.result', { score: mine })}</p>
        <p className="quiz-explain">{line}</p>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={() => setPhase('pick')}>
            {t('chaos.bull.again')}
          </button>
          <button type="button" className="quiz-ghost" onClick={onBack}>
            {t('chaos.bull.back')}
          </button>
        </div>
      </div>
    );
  }

  const secondsLeft = Math.ceil(((TICKS - tug.tick) * TICK_MS) / 1000);
  return (
    <div>
      <header className="quiz-head">
        <span className="quiz-round">{t('chaos.bull.title')}</span>
        <span className="chaos-timer">{t('chaos.bull.time', { n: secondsLeft })}</span>
        <span className="quiz-score">{t('chaos.bull.meter', { n: mine })}</span>
      </header>
      <div
        className="chaos-tug"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={mine}
      >
        <div className="chaos-tug-fill" style={{ width: `${mine}%` }} />
      </div>
      <button type="button" className="chaos-push" autoFocus onClick={push}>
        {t('chaos.bull.press')}
      </button>
    </div>
  );
}
