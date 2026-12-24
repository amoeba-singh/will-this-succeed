import { recordStats } from '@/ui/photo/runStats';
import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '@/contracts';
import { t } from '@/core/copy';
import { BullBear } from './BullBearGame';
import { FatFinger } from './FatFingerGame';
import { MemeGallery } from './MemeGallery';
import { RumourMill } from './RumourMill';
import '../quiz/quiz.css';
import '../fno/fno.css';
import '../risk/risk.css';
import './chaos.css';

type GameId = 'fat' | 'rumour' | 'bull' | 'memes';
const GAMES: readonly GameId[] = ['fat', 'rumour', 'bull', 'memes'];

/** Chaos Floor hub (C-13): four mini-games, each with a score and a funny result line. */
export default function ChaosActivity({ onComplete, onExit }: ActivityProps) {
  const [started, setStarted] = useState(false);
  const [game, setGame] = useState<GameId | undefined>(undefined);
  const [best, setBest] = useState<Partial<Record<GameId, number>>>({});
  const completed = useRef(false);

  const played = GAMES.filter((g) => best[g] !== undefined).length;
  const allPlayed = played === GAMES.length;

  useEffect(() => {
    if (!allPlayed || completed.current) return;
    completed.current = true;
    const total = GAMES.reduce((sum, g) => sum + (best[g] ?? 0), 0);
    onComplete({ score: total, stamp: true, takeaway: t('chaos.memes.note') });
  }, [allPlayed, best, onComplete]);

  const record = (id: GameId) => (score: number) =>
    setBest((b) => ({ ...b, [id]: Math.max(b[id] ?? 0, score) }));

  if (!started) {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t('chaos.intro.title')}</h2>
        <p className="fno-sim">{t('chaos.sim')}</p>
        <p className="quiz-sub">{t('chaos.intro.sub')}</p>
        <ul className="quiz-rules">
          {(['0', '1'] as const).map((i) => (
            <li key={i}>{t(`chaos.intro.rules.${i}`)}</li>
          ))}
        </ul>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={() => setStarted(true)}>
            {t('chaos.intro.start')}
          </button>
          <button type="button" className="quiz-ghost" onClick={onExit}>
            {t('chaos.intro.leave')}
          </button>
        </div>
      </div>
    );
  }

  const back = () => setGame(undefined);

  return (
    <div className="quiz-card quiz-card-wide">
      {game === undefined ? (
        <>
          <header className="quiz-head">
            <span className="quiz-round">{t('chaos.title')}</span>
            <span className="fno-sim">{t('chaos.sim')}</span>
            <button type="button" className="quiz-ghost quiz-leave" onClick={onExit}>
              {t('chaos.intro.leave')}
            </button>
          </header>
          <h2 className="quiz-question">{t('chaos.hub.title')}</h2>
          <ul className="chaos-hub">
            {GAMES.map((g) => (
              <li key={g}>
                <button type="button" className="fno-choice chaos-card" onClick={() => setGame(g)}>
                  <strong>
                    {t(`chaos.hub.games.${g}`)}
                    {best[g] !== undefined ? ` ✓ ${t('chaos.hub.done')}` : ''}
                  </strong>
                  <span>{t(`chaos.hub.blurbs.${g}`)}</span>
                  {best[g] !== undefined && g !== 'memes' && (
                    <span>{t('chaos.hub.best', { score: best[g]! })}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          {allPlayed && (
            <p className="quiz-stamp">
              {t('chaos.complete.line')} {t('chaos.complete.stamp')}
            </p>
          )}
        </>
      ) : game === 'fat' ? (
        <FatFinger
          onDone={(score, max) => {
            recordStats({ fat: { score, max } });
            record('fat')(score);
          }}
          onBack={back}
        />
      ) : game === 'rumour' ? (
        <RumourMill onDone={record('rumour')} onBack={back} />
      ) : game === 'bull' ? (
        <BullBear onDone={record('bull')} onBack={back} />
      ) : (
        <MemeGallery onDone={record('memes')} onBack={back} />
      )}
    </div>
  );
}
