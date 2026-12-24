import { recordStats } from '@/ui/photo/runStats';
import { useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '@/contracts';
import { t } from '@/core/copy';
import { emit } from '@/core/events';
import { useGameStore } from '@/core/store';
import { STARTING_WALLET } from '@/core/store/activity';
import boardStub from '@/data/fnoBoard.json';
import { CandleChart } from '../charts/CandleChart';
import {
  BROKERAGE,
  EXPIRIES,
  LOT_SIZE,
  advance,
  currentPremium,
  decayCost,
  exitRound,
  maxAffordableLots,
  needsRefill,
  newMarket,
  openRound,
  pnlNow,
  quote,
  settleWallet,
  spotAt,
  takeawayFor,
  type Market,
  type Moneyness,
  type Round,
  type Side,
} from './engine';
import {
  buildBoard,
  loadPlayerBoard,
  recordRound,
  savePlayerBoard,
  type PlayerBoard,
} from './board';
import '../quiz/quiz.css';
import '../charts/charts.css';
import './fno.css';

const MONEYNESS: readonly Moneyness[] = ['itm', 'atm', 'otm'];
const inr = (n: number): string =>
  `${n < 0 ? '-' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;
const signed = (n: number): string => `${n > 0 ? '+' : ''}${inr(n)}`;
const seed = (): number => Math.floor(Math.random() * 1_000_000_000);
const storage = (): Storage | undefined => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};

type Stage = 'intro' | 'setup' | 'live' | 'result';

/** Mock F&O Desk (C-11). One completed round grants the stamp. Simulation, virtual money. */
export default function FnoActivity({ onComplete, onExit }: ActivityProps) {
  const wallet = useGameStore((s) => s.fnoWallet);
  const setWallet = useGameStore((s) => s.setFnoWallet);
  const nickname = useGameStore((s) => s.nickname);
  const setNickname = useGameStore((s) => s.setNickname);

  const [stage, setStage] = useState<Stage>('intro');
  const [market, setMarket] = useState<Market>(() => newMarket(seed()));
  const [side, setSide] = useState<Side>('call');
  const [moneyness, setMoneyness] = useState<Moneyness>('atm');
  const [expiry, setExpiry] = useState<number>(5);
  const [lots, setLots] = useState(1);
  const [round, setRound] = useState<Round | undefined>(undefined);
  const [board, setBoard] = useState<PlayerBoard>(() => loadPlayerBoard(storage()));
  const [refilled, setRefilled] = useState(false);
  const rounds = useRef(0);

  const spot = spotAt(market, 0);
  const affordable = maxAffordableLots(market, { side, moneyness, expiry }, wallet);
  const chosenLots = Math.min(lots, Math.max(affordable, 1));
  const q = quote(market, { side, moneyness, expiry, lots: chosenLots });
  const canOpen = affordable >= 1;

  const rows = useMemo(() => buildBoard(boardStub, board, nickname), [board, nickname]);

  const newRound = () => {
    setMarket(newMarket(seed()));
    setRound(undefined);
    setRefilled(false);
    setStage('setup');
  };

  const finish = (closed: Round, m: Market) => {
    const after = settleWallet(wallet, closed);
    const broke = needsRefill(after);
    setWallet(broke ? STARTING_WALLET : after);
    setRefilled(broke);
    const nextBoard = recordRound(board, closed.pnl ?? 0);
    setBoard(nextBoard);
    savePlayerBoard(storage(), nextBoard);
    emit({ type: 'trade.closed', pnl: closed.pnl ?? 0 });
    if ((closed.pnl ?? 0) < 0) recordStats({ worstPnl: closed.pnl ?? 0 });
    rounds.current += 1;
    onComplete({
      score: Math.round(closed.pnl ?? 0),
      stamp: true,
      takeaway: t(`fno.takeaway.${takeawayFor(m, closed)}`),
    });
    setRound(closed);
    setStage('result');
  };

  const open = () => {
    const r = openRound(market, { side, moneyness, expiry, lots: chosenLots }, wallet);
    if (!r) return;
    emit({ type: 'trade.opened', side: side === 'call' ? 'up' : 'down' });
    setRound(r);
    setStage('live');
  };

  const step = () => {
    if (!round) return;
    const moved = advance(market, round);
    if (moved.status === 'closed') finish(moved, market);
    else setRound(moved);
  };

  const exit = () => {
    if (round) finish(exitRound(market, round), market);
  };

  const header = (
    <header className="quiz-head">
      <span className="quiz-round">{t('fno.title')}</span>
      <span className="fno-sim">{t('fno.sim')}</span>
      <span className="quiz-score">{t('fno.wallet', { amount: inr(wallet) })}</span>
      <button type="button" className="quiz-ghost quiz-leave" onClick={onExit}>
        {t('fno.intro.leave')}
      </button>
    </header>
  );

  if (stage === 'intro') {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t('fno.intro.title')}</h2>
        <p className="fno-sim">{t('fno.sim')}</p>
        <p className="quiz-sub">{t('fno.intro.sub')}</p>
        <ul className="quiz-rules">
          {(['0', '1', '2', '3'] as const).map((i) => (
            <li key={i}>{t(`fno.intro.rules.${i}`)}</li>
          ))}
        </ul>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={newRound}>
            {t('fno.intro.start')}
          </button>
          <button type="button" className="quiz-ghost" onClick={onExit}>
            {t('fno.intro.leave')}
          </button>
        </div>
      </div>
    );
  }

  const chart = (r?: Round) => (
    <CandleChart
      candles={[...market.history.slice(-14), ...market.future.slice(0, r?.step ?? 0)]}
      label={t('charts.chartLabel', { n: 14 + (r?.step ?? 0) })}
      height={200}
    />
  );

  if (stage === 'setup') {
    return (
      <div className="quiz-card quiz-card-wide">
        {header}
        <h2 className="quiz-question">{t('fno.setup.title')}</h2>
        <p className="quiz-sub">{t('fno.setup.spot', { spot: spot.toFixed(1) })}</p>
        {chart()}

        <fieldset className="fno-group">
          <legend>{t('fno.setup.side')}</legend>
          {(['call', 'put'] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={`fno-choice${side === s ? ' is-on' : ''}`}
              onClick={() => setSide(s)}
            >
              {t(`fno.setup.${s}`)}
            </button>
          ))}
        </fieldset>

        <fieldset className="fno-group">
          <legend>{t('fno.setup.strike')}</legend>
          {MONEYNESS.map((m) => {
            const mq = quote(market, { side, moneyness: m, expiry, lots: 1 });
            return (
              <button
                key={m}
                type="button"
                className={`fno-choice${moneyness === m ? ' is-on' : ''}`}
                onClick={() => setMoneyness(m)}
              >
                <strong>{t(`fno.setup.${m}`)}</strong>
                <span>
                  {t('fno.setup.strikeLine', { strike: mq.strike, premium: mq.premium.toFixed(1) })}
                </span>
              </button>
            );
          })}
        </fieldset>

        <fieldset className="fno-group">
          <legend>{t('fno.setup.expiry')}</legend>
          {EXPIRIES.map((e) => (
            <button
              key={e}
              type="button"
              className={`fno-choice${expiry === e ? ' is-on' : ''}`}
              onClick={() => setExpiry(e)}
            >
              {t('fno.setup.expiryOption', { n: e })}
            </button>
          ))}
        </fieldset>

        <fieldset className="fno-group">
          <legend>{t('fno.setup.lots')}</legend>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              disabled={n > affordable}
              className={`fno-choice${chosenLots === n ? ' is-on' : ''}`}
              onClick={() => setLots(n)}
            >
              {t('fno.setup.lotsOption', { n, size: LOT_SIZE })}
            </button>
          ))}
        </fieldset>

        <p className="quiz-explain">
          {canOpen
            ? t('fno.setup.cost', { cost: inr(q.cost), fee: inr(BROKERAGE) })
            : t('fno.setup.tooPoor')}{' '}
          {t('fno.setup.hint')}
        </p>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" disabled={!canOpen} onClick={open}>
            {t('fno.setup.open')}
          </button>
        </div>
      </div>
    );
  }

  if (!round) return null;

  if (stage === 'live') {
    const pnl = pnlNow(market, round);
    const left = round.expiry - round.step;
    return (
      <div className="quiz-card quiz-card-wide">
        {header}
        <h2 className="quiz-question">{t('fno.live.title')}</h2>
        <p className="quiz-sub">
          {t('fno.live.position', {
            lots: round.lots,
            side: t(`fno.setup.${round.side}`).split(' ·')[0] ?? round.side,
            strike: round.strike,
          })}
        </p>
        {chart(round)}
        <div className="fno-stats">
          <span>{t('fno.live.spot', { spot: spotAt(market, round.step).toFixed(1) })}</span>
          <span>
            {t('fno.live.premium', {
              premium: currentPremium(market, round).toFixed(1),
              entry: round.entryPremium.toFixed(1),
            })}
          </span>
          <span className={pnl >= 0 ? 'fno-up' : 'fno-down'}>
            {t('fno.live.pnl', { pnl: signed(pnl) })}
          </span>
          <span>{t('fno.live.days', { n: left })}</span>
        </div>
        <p className="quiz-explain">{t('fno.live.decay')}</p>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={step}>
            {left === 1 ? t('fno.live.nextLast') : t('fno.live.next')}
          </button>
          <button type="button" className="quiz-ghost" onClick={exit}>
            {t('fno.live.exit')}
          </button>
        </div>
      </div>
    );
  }

  // result
  const pnl = round.pnl ?? 0;
  const decay = decayCost(round);
  return (
    <div className="quiz-card quiz-card-wide">
      {header}
      <h2 className="quiz-title">{t('fno.result.title')}</h2>
      {chart(round)}
      <p className={`quiz-score-big ${pnl >= 0 ? 'fno-up' : 'fno-down'}`}>
        {t('fno.result.pnl', { pnl: signed(pnl) })}
      </p>
      <p className="quiz-sub">
        {round.closedBy === 'expiry'
          ? t('fno.result.closedExpiry', { premium: (round.exitPremium ?? 0).toFixed(1) })
          : t('fno.result.closedExit', { premium: (round.exitPremium ?? 0).toFixed(1) })}{' '}
        {decay > 0 ? t('fno.result.decay', { amount: inr(decay) }) : ''}
      </p>
      <p className="quiz-explain">
        <strong>{t('fno.result.takeawayLabel')}:</strong>{' '}
        {t(`fno.takeaway.${takeawayFor(market, round)}`)}
      </p>
      {refilled && (
        <p className="quiz-sub">{t('fno.result.refill', { amount: inr(STARTING_WALLET) })}</p>
      )}
      <p className="quiz-stamp">{t('fno.result.stamp')}</p>

      <section className="fno-board" aria-label={t('fno.board.title')}>
        <h3>{t('fno.board.title')}</h3>
        <ol>
          {rows.map((r) => (
            <li key={r.nick} className={r.you ? 'is-you' : ''}>
              <span>{r.you ? `${r.nick} (${t('fno.board.you')})` : r.nick}</span>
              <span className={r.pnl >= 0 ? 'fno-up' : 'fno-down'}>{signed(r.pnl)}</span>
            </li>
          ))}
        </ol>
        <label className="fno-optin">
          <input
            type="checkbox"
            checked={board.optedIn}
            onChange={(e) => {
              const next = { ...board, optedIn: e.target.checked };
              setBoard(next);
              savePlayerBoard(storage(), next);
            }}
          />
          {t('fno.board.optIn')}
        </label>
        {board.optedIn && (
          <input
            className="fno-nick"
            type="text"
            maxLength={24}
            placeholder={t('fno.board.nickname')}
            aria-label={t('fno.board.nickname')}
            value={nickname ?? ''}
            onChange={(e) => setNickname(e.target.value || undefined)}
          />
        )}
        <p className="quiz-sub">{t('fno.board.note')}</p>
      </section>

      <p className="quiz-sub">{t('fno.result.disclaimer')}</p>
      <div className="quiz-actions">
        <button type="button" className="quiz-primary" autoFocus onClick={newRound}>
          {t('fno.result.again')}
        </button>
        <button type="button" className="quiz-ghost" onClick={onExit}>
          {t('fno.result.close')}
        </button>
      </div>
    </div>
  );
}
