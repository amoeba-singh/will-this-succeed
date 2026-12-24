import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '@/contracts';
import { copy, t } from '@/core/copy';
import { loadMembers, shownName, shownQuote } from '@/core/members';
import { useGameStore } from '@/core/store';
import {
  MAX_NICK,
  MAX_TEXT,
  addEntry,
  loadEntries,
  saveEntries,
  type GuestEntry,
} from './guestbook';
import '../quiz/quiz.css';
import '../fno/fno.css';
import '../chaos/chaos.css';
import '../risk/risk.css';
import './lounge.css';

type Tab = 'memories' | 'jokes' | 'guestbook' | 'vending';
const TABS: readonly Tab[] = ['memories', 'jokes', 'guestbook', 'vending'];

const storage = (): Storage | undefined => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};

/** Chai Lounge (C-08): memories, inside jokes, a local guestbook and a vending machine of advice. */
export default function LoungeActivity({ onComplete, onExit }: ActivityProps) {
  const savedNick = useGameStore((s) => s.nickname);
  const [started, setStarted] = useState(false);
  const [tab, setTab] = useState<Tab>('memories');
  const [visited, setVisited] = useState<ReadonlySet<Tab>>(() => new Set<Tab>(['memories']));
  const [chai, setChai] = useState<Record<number, number>>({});
  const [entries, setEntries] = useState<GuestEntry[]>(() => loadEntries(storage()));
  const [nick, setNick] = useState(savedNick ?? '');
  const [text, setText] = useState('');
  const [tips, setTips] = useState<string[]>([]);
  const completed = useRef(false);

  const members = useMemo(() => loadMembers(), []);
  const jokes = useMemo(() => copy.all('lounge.jokes.items'), []);
  const allTips = useMemo(() => copy.all('lounge.vending.tips'), []);

  const done = visited.size === TABS.length;
  useEffect(() => {
    if (!done || completed.current) return;
    completed.current = true;
    onComplete({
      score: TABS.length,
      maxScore: TABS.length,
      stamp: true,
      takeaway: t('lounge.vending.tips.0'),
    });
  }, [done, onComplete]);

  const go = (next: Tab) => {
    setTab(next);
    setVisited((v) => new Set(v).add(next));
  };

  const sign = () => {
    const next = addEntry(entries, nick, text, Date.now());
    if (next.length === entries.length && next[0] === entries[0]) return;
    setEntries(next);
    saveEntries(storage(), next);
    setText('');
  };

  const vend = () => {
    const tip = allTips[Math.floor(Math.random() * allTips.length)];
    if (tip) setTips((list) => (list.includes(tip) ? list : [tip, ...list]));
  };

  if (!started) {
    return (
      <div className="quiz-card">
        <h2 className="quiz-title">{t('lounge.intro.title')}</h2>
        <p className="quiz-sub">{t('lounge.intro.sub')}</p>
        <ul className="quiz-rules">
          {(['0', '1'] as const).map((i) => (
            <li key={i}>{t(`lounge.intro.rules.${i}`)}</li>
          ))}
        </ul>
        <div className="quiz-actions">
          <button type="button" className="quiz-primary" autoFocus onClick={() => setStarted(true)}>
            {t('lounge.intro.start')}
          </button>
          <button type="button" className="quiz-ghost" onClick={onExit}>
            {t('lounge.intro.leave')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-card quiz-card-wide">
      <header className="quiz-head">
        <span className="quiz-round">{t('lounge.title')}</span>
        <button type="button" className="quiz-ghost quiz-leave" onClick={onExit}>
          {t('lounge.intro.leave')}
        </button>
      </header>
      <nav className="risk-tabs" aria-label={t('lounge.title')}>
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            className={`fno-choice${tab === id ? ' is-on' : ''}`}
            onClick={() => go(id)}
          >
            {t(`lounge.tabs.${id}`)}
            {visited.has(id) && id !== tab ? ' ✓' : ''}
          </button>
        ))}
      </nav>

      {tab === 'memories' && (
        <section>
          <h2 className="quiz-question">{t('lounge.memories.title')}</h2>
          <p className="quiz-sub">{t('lounge.memories.sub')}</p>
          <ul className="lounge-grid">
            {members.map((m) => {
              const quote = shownQuote(m);
              return (
                <li key={m.id} className="lounge-note">
                  <strong>{shownName(m) ?? t('lounge.memories.anon')}</strong>
                  {quote && <p>{quote}</p>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tab === 'jokes' && (
        <section>
          <h2 className="quiz-question">{t('lounge.jokes.title')}</h2>
          <p className="quiz-sub">{t('lounge.jokes.sub')}</p>
          <ul className="lounge-grid">
            {jokes.map((j, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="lounge-note lounge-joke"
                  onClick={() => setChai((c) => ({ ...c, [i]: (c[i] ?? 0) + 1 }))}
                >
                  <span>{j}</span>
                  {chai[i] ? <em>{t('lounge.jokes.chai', { n: chai[i] })}</em> : null}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'guestbook' && (
        <section>
          <h2 className="quiz-question">{t('lounge.guestbook.title')}</h2>
          <p className="quiz-sub">{t('lounge.guestbook.sub')}</p>
          <div className="lounge-form">
            <input
              className="fno-nick"
              type="text"
              maxLength={MAX_NICK}
              placeholder={t('lounge.guestbook.nick')}
              aria-label={t('lounge.guestbook.nick')}
              value={nick}
              onChange={(e) => setNick(e.target.value)}
            />
            <textarea
              className="lounge-text"
              maxLength={MAX_TEXT}
              placeholder={t('lounge.guestbook.message')}
              aria-label={t('lounge.guestbook.message')}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <p className="quiz-sub">{t('lounge.guestbook.max', { n: MAX_TEXT - text.length })}</p>
            <button type="button" className="quiz-primary" onClick={sign}>
              {t('lounge.guestbook.sign')}
            </button>
          </div>
          {entries.length === 0 ? (
            <p className="quiz-sub">{t('lounge.guestbook.empty')}</p>
          ) : (
            <ul className="lounge-entries">
              {entries.slice(0, 6).map((e) => (
                <li key={e.at}>
                  <strong>{e.nick}</strong> {e.text}
                </li>
              ))}
            </ul>
          )}
          <p className="quiz-sub">{t('lounge.guestbook.note')}</p>
        </section>
      )}

      {tab === 'vending' && (
        <section>
          <h2 className="quiz-question">{t('lounge.vending.title')}</h2>
          <p className="quiz-sub">{t('lounge.vending.sub')}</p>
          <button type="button" className="quiz-primary" onClick={vend}>
            {t('lounge.vending.coin')}
          </button>
          {tips.length === 0 ? (
            <p className="quiz-explain">{t('lounge.vending.empty')}</p>
          ) : (
            <ul className="lounge-entries">
              {tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          )}
          <p className="quiz-sub">{t('lounge.vending.seen', { n: tips.length })}</p>
        </section>
      )}

      {done && (
        <p className="quiz-stamp">
          {t('lounge.complete.line')} {t('lounge.complete.stamp')}
        </p>
      )}
    </div>
  );
}
