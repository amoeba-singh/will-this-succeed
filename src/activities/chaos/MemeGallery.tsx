import { useEffect, useRef, useState } from 'react';
import { t } from '@/core/copy';
import memes from '@/data/memeCharts.json';

interface GameProps {
  onDone: (score: number, max: number, line: string) => void;
  onBack: () => void;
}

const W = 520;
const H = 180;
const PAD = 14;

function MemeChart({ points, kind, label }: { points: number[]; kind: string; label: string }) {
  const max = Math.max(...points);
  const step = (W - PAD * 2) / points.length;
  const y = (v: number) => H - PAD - (v / max) * (H - PAD * 2);
  return (
    <svg className="risk-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {kind === 'bars' ? (
        points.map((v, i) => (
          <rect
            key={i}
            className="risk-bar"
            x={PAD + i * step + 3}
            y={y(v)}
            width={step - 6}
            height={H - PAD - y(v)}
            rx={3}
          />
        ))
      ) : (
        <polyline
          className="risk-line"
          points={points.map((v, i) => `${PAD + i * step + step / 2},${y(v)}`).join(' ')}
        />
      )}
    </svg>
  );
}

/** Meme chart gallery: look at all six to finish. */
export function MemeGallery({ onDone, onBack }: GameProps) {
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const reported = useRef(false);
  const entry = memes[index]!;
  const allSeen = seen.size === memes.length;

  useEffect(() => {
    if (!allSeen || reported.current) return;
    reported.current = true;
    onDone(memes.length, memes.length, t('chaos.memes.note'));
    // onDone is stable for the life of the hub.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allSeen]);

  const go = (to: number) => {
    const clamped = Math.min(Math.max(to, 0), memes.length - 1);
    setIndex(clamped);
    setSeen((s) => new Set(s).add(clamped));
  };

  return (
    <div>
      <header className="quiz-head">
        <span className="quiz-round">{t('chaos.memes.title')}</span>
        <span>{t('chaos.memes.seen', { n: seen.size, total: memes.length })}</span>
      </header>
      <p className="quiz-sub">{t('chaos.memes.sub')}</p>
      <h2 className="quiz-question">{t(`chaos.memes.items.${entry.id}.title`)}</h2>
      <MemeChart
        points={entry.points}
        kind={entry.kind}
        label={t(`chaos.memes.items.${entry.id}.title`)}
      />
      <p className="quiz-explain">{t(`chaos.memes.items.${entry.id}.caption`)}</p>
      <div className="quiz-actions">
        <button
          type="button"
          className="quiz-ghost"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          {t('chaos.memes.prev')}
        </button>
        <button
          type="button"
          className="quiz-primary"
          autoFocus
          disabled={index === memes.length - 1}
          onClick={() => go(index + 1)}
        >
          {t('chaos.memes.next')}
        </button>
        <button type="button" className="quiz-ghost" onClick={onBack}>
          {allSeen ? t('chaos.memes.done') : t('chaos.hub.back')}
        </button>
      </div>
    </div>
  );
}
