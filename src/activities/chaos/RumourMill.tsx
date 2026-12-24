import { useState } from 'react';
import { t } from '@/core/copy';
import data from '@/data/rumours.json';
import { POINTS, ROUNDS, isCorrect, maxScore, pickRumours, type RumourEntry } from './rumours';

interface GameProps {
  onDone: (score: number, max: number, line: string) => void;
  onBack: () => void;
}

/** Rumour Mill: real headline or rumour, eight times. */
export function RumourMill({ onDone, onBack }: GameProps) {
  const [entries] = useState<RumourEntry[]>(() =>
    pickRumours(data, Math.floor(Math.random() * 1_000_000_000)),
  );
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [said, setSaid] = useState<boolean | undefined>(undefined);
  const [result, setResult] = useState('');

  const done = index >= entries.length;
  const entry = entries[index];

  if (done) {
    const max = maxScore(entries.length);
    return (
      <div>
        <h2 className="quiz-question">{t('chaos.rumour.title')}</h2>
        <p className="quiz-score-big">
          {t('chaos.rumour.score', { score })} / {max}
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
  if (!entry) return null;

  const answered = said !== undefined;
  const judge = (saidReal: boolean) => {
    if (answered) return;
    setSaid(saidReal);
    if (isCorrect(entry, saidReal)) setScore((s) => s + POINTS);
  };

  return (
    <div>
      <header className="quiz-head">
        <span className="quiz-round">{t('chaos.rumour.title')}</span>
        <span>{t('chaos.rumour.round', { n: index + 1, total: ROUNDS })}</span>
        <span className="quiz-score">{t('chaos.rumour.score', { score })}</span>
      </header>
      <blockquote className="chaos-headline">
        {t(`chaos.rumour.items.${entry.id}.headline`)}
        <cite>
          {t('chaos.rumour.source', { source: t(`chaos.rumour.items.${entry.id}.source`) })}
        </cite>
      </blockquote>
      <div className="quiz-actions">
        {([true, false] as const).map((v) => (
          <button
            key={String(v)}
            type="button"
            disabled={answered}
            className={`quiz-primary${answered && entry.real === v ? ' is-right' : ''}`}
            onClick={() => judge(v)}
          >
            {t(v ? 'chaos.rumour.real' : 'chaos.rumour.fake')}
          </button>
        ))}
      </div>
      {answered && (
        <div className="quiz-feedback" role="status">
          <p className="quiz-anchor">
            {isCorrect(entry, said) ? t('chaos.rumour.right') : t('chaos.rumour.wrong')}
          </p>
          <p className="quiz-explain">
            {t('chaos.rumour.tell', { tell: t(`chaos.rumour.items.${entry.id}.tell`) })}
          </p>
          <button
            type="button"
            className="quiz-primary"
            autoFocus
            onClick={() => {
              if (index + 1 >= entries.length) {
                const max = maxScore(entries.length);
                const ratio = score / max;
                const line = t(
                  `chaos.rumour.tiers.${ratio >= 0.8 ? 'high' : ratio >= 0.5 ? 'mid' : 'low'}`,
                );
                setResult(line);
                onDone(score, max, line);
              }
              setSaid(undefined);
              setIndex(index + 1);
            }}
          >
            {index + 1 >= entries.length ? t('chaos.rumour.finish') : t('chaos.rumour.next')}
          </button>
        </div>
      )}
    </div>
  );
}
