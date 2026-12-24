import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '@/contracts';
import { t } from '@/core/copy';
import {
  HOLDINGS,
  MAX_HOLDINGS,
  MAX_SHOCK,
  POSITIONS,
  PORTFOLIO_VALUE,
  histogram,
  panicLevel,
  payoff,
  portfolioSigma,
  shockImpact,
  sigmaFloor,
  simulateOutcomes,
  worstLoss,
  type PositionKind,
} from './engine';
import { Histogram, PayoffChart } from './RiskCharts';
import '../quiz/quiz.css';
import '../fno/fno.css';
import './risk.css';

type Tab = 'payoff' | 'shock' | 'tank';
const TABS: readonly Tab[] = ['payoff', 'shock', 'tank'];

const pct = (n: number, digits = 1): string => `${n > 0 ? '+' : ''}${(n * 100).toFixed(digits)}%`;
const inr = (n: number): string =>
  `${n < 0 ? '-' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;

/** Risk Lab (C-12): three experiments, each locked in with a one-line takeaway. */
export default function RiskActivity({ onComplete, onExit }: ActivityProps) {
  const [started, setStarted] = useState(false);
  const [tab, setTab] = useState<Tab>('payoff');
  const [locked, setLocked] = useState<Record<Tab, boolean>>({
    payoff: false,
    shock: false,
    tank: false,
  });
  const [kind, setKind] = useState<PositionKind>('call');
  const [spot, setSpot] = useState(1000);
  const [shock, setShock] = useState(0);
  const [stocks, setStocks] = useState(1);
  const [seed] = useState(() => Math.floor(Math.random() * 1_000_000_000));
  const completed = useRef(false);

  const allDone = locked.payoff && locked.shock && locked.tank;
  useEffect(() => {
    if (!allDone || completed.current) return;
    completed.current = true;
    onComplete({ score: 3, maxScore: 3, stamp: true, takeaway: t('risk.tank.takeawayAll') });
  }, [allDone, onComplete]);

  const impact = useMemo(() => shockImpact(HOLDINGS, shock), [shock]);
  const outcomes = useMemo(() => simulateOutcomes(seed, stocks), [seed, stocks]);
  const bars = useMemo(() => histogram(outcomes, 25, -1, 1), [outcomes]);

  const lock = (which: Tab) => setLocked((l) => ({ ...l, [which]: true }));

  if (!started) {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t('risk.intro.title')}</h2>
        <p className="fno-sim">{t('risk.sim')}</p>
        <p className="quiz-sub">{t('risk.intro.sub')}</p>
        <ul className="quiz-rules">
          {(['0', '1'] as const).map((i) => (
            <li key={i}>{t(`risk.intro.rules.${i}`)}</li>
          ))}
        </ul>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={() => setStarted(true)}>
            {t('risk.intro.start')}
          </button>
          <button type="button" className="quiz-ghost" onClick={onExit}>
            {t('risk.intro.leave')}
          </button>
        </div>
      </div>
    );
  }

  const takeaway = (which: Tab, text: string) =>
    locked[which] ? (
      <p className="quiz-explain risk-takeaway" role="status">
        <strong>{t('risk.takeawayLabel')}:</strong> {text}
      </p>
    ) : (
      <div className="quiz-actions">
        <button type="button" className="quiz-primary" onClick={() => lock(which)}>
          {t('risk.lock')}
        </button>
      </div>
    );

  return (
    <div className="quiz-card quiz-card-wide">
      <header className="quiz-head">
        <span className="quiz-round">{t('risk.title')}</span>
        <span className="fno-sim">{t('risk.sim')}</span>
        <button type="button" className="quiz-ghost quiz-leave" onClick={onExit}>
          {t('risk.intro.leave')}
        </button>
      </header>

      <nav className="risk-tabs" aria-label={t('risk.title')}>
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            className={`fno-choice${tab === id ? ' is-on' : ''}`}
            onClick={() => setTab(id)}
          >
            {t(`risk.tabs.${id}`)}
            {locked[id] ? ` ✓ ${t('risk.done')}` : ''}
          </button>
        ))}
      </nav>

      {tab === 'payoff' && (
        <section>
          <h2 className="quiz-question">{t('risk.payoff.title')}</h2>
          <p className="quiz-sub">{t('risk.payoff.sub')}</p>
          <div className="fno-group">
            {POSITIONS.map((p) => (
              <button
                key={p}
                type="button"
                className={`fno-choice${kind === p ? ' is-on' : ''}`}
                onClick={() => setKind(p)}
              >
                {t(`risk.payoff.positions.${p}`)}
              </button>
            ))}
          </div>
          <PayoffChart kind={kind} spot={spot} label={t(`risk.payoff.shapes.${kind}`)} />
          <label className="risk-slider">
            {t('risk.payoff.spot', { spot })}
            <input
              type="range"
              min={800}
              max={1200}
              step={5}
              value={spot}
              onChange={(e) => setSpot(Number(e.target.value))}
            />
          </label>
          <div className="fno-stats">
            <span className={payoff(kind, spot) >= 0 ? 'fno-up' : 'fno-down'}>
              {t('risk.payoff.pnl', { pnl: payoff(kind, spot).toFixed(0) })}
            </span>
            <span>{t('risk.payoff.worst', { loss: worstLoss(kind).toFixed(0) })}</span>
          </div>
          <p className="quiz-explain">{t(`risk.payoff.shapes.${kind}`)}</p>
          {takeaway('payoff', t(`risk.payoff.takeaway.${kind}`))}
        </section>
      )}

      {tab === 'shock' && (
        <section className="risk-shock" style={{ ['--panic' as string]: panicLevel(shock) }}>
          <h2 className="quiz-question">{t('risk.shock.title')}</h2>
          <p className="quiz-sub">{t('risk.shock.sub', { value: inr(PORTFOLIO_VALUE) })}</p>
          <label className="risk-slider">
            {t('risk.shock.slider', { shock: pct(shock, 0) })}
            <input
              type="range"
              min={-MAX_SHOCK * 100}
              max={MAX_SHOCK * 100}
              step={1}
              value={shock * 100}
              onChange={(e) => setShock(Number(e.target.value) / 100)}
            />
          </label>
          <p className={`quiz-score-big ${impact.change >= 0 ? 'fno-up' : 'fno-down'}`}>
            {t('risk.shock.value', { value: inr(impact.value), change: pct(impact.change) })}
          </p>
          <ul className="risk-holdings">
            {impact.perHolding.map((h) => (
              <li key={h.id}>
                <span>{t(`risk.shock.holdings.${h.id}`)}</span>
                <span className={h.change >= 0 ? 'fno-up' : 'fno-down'}>{pct(h.change)}</span>
              </li>
            ))}
          </ul>
          <p className="quiz-sub">{t('risk.shock.lights')}</p>
          {takeaway('shock', t('risk.shock.takeaway'))}
        </section>
      )}

      {tab === 'tank' && (
        <section>
          <h2 className="quiz-question">{t('risk.tank.title')}</h2>
          <p className="quiz-sub">{t('risk.tank.sub')}</p>
          <Histogram counts={bars} label={t('risk.tank.axis')} />
          <label className="risk-slider">
            {t('risk.tank.slider', { n: stocks })}
            <input
              type="range"
              min={1}
              max={MAX_HOLDINGS}
              step={1}
              value={stocks}
              onChange={(e) => setStocks(Number(e.target.value))}
            />
          </label>
          <div className="fno-stats">
            <span>
              {t('risk.tank.sigma', { sigma: pct(portfolioSigma(stocks), 0).replace('+', '') })}
            </span>
            <span>{t('risk.tank.floor', { floor: pct(sigmaFloor(), 0).replace('+', '') })}</span>
          </div>
          <p className="quiz-sub">{t('risk.tank.axis')}</p>
          {takeaway('tank', t('risk.tank.takeaway'))}
        </section>
      )}

      {allDone && (
        <p className="quiz-stamp">
          {t('risk.complete.line')} {t('risk.complete.stamp')}
        </p>
      )}
    </div>
  );
}
