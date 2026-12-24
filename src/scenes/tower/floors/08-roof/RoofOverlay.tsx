import { useEffect, useMemo, useRef, useState } from 'react';
import { copy, t } from '@/core/copy';
import { requestTeleportTo } from './teleport';
import {
  initialsOf,
  PRIVATE_LABEL,
  shownName,
  shownOneLiner,
  shownQuote,
  awardedMembers,
} from '@/core/members';
import { searchMembers } from '@/core/memberSearch';
import type { BatchMember } from '@/contracts';
import {
  MAX_NOTE,
  canOpen,
  clean,
  daysUntilOpen,
  loadNote,
  saveNote,
  seal,
  toText,
  type CapsuleNote,
} from './capsule';
import { spawn as spawnConfetti, step as stepConfetti, type Particle } from './confetti';
import { rng } from '@/activities/charts/toolkit';
import { closePanel, openCard, openPanel, useRoofUi } from './roofUi';
import { memberById, roofMembers } from './roofData';
import './roof.css';

const reduced = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function RoofOverlay() {
  const ui = useRoofUi();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.code === 'Escape' && ui.panel !== 'none') {
        closePanel();
        return;
      }
      if (ui.panel !== 'none' || tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'KeyF') {
        e.preventDefault();
        openPanel('search');
      } else if (e.code === 'KeyC') openPanel('constellation');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ui.panel]);

  return (
    <>
      {ui.panel === 'none' && (
        <nav className="roof-toolbar" aria-label="Roof tools">
          <button type="button" onClick={() => openPanel('constellation')}>
            {t('roof.toolbar.constellation')} <kbd>C</kbd>
          </button>
          <button type="button" onClick={() => openPanel('awards')}>
            {t('roof.toolbar.awards')}
          </button>
          <button type="button" onClick={() => openPanel('capsule')}>
            {t('roof.toolbar.capsule')}
          </button>
          <button type="button" onClick={() => openPanel('search')}>
            {t('roof.toolbar.search')} <kbd>F</kbd>
          </button>
        </nav>
      )}
      {ui.panel === 'card' && ui.memberId && <MemberCard id={ui.memberId} />}
      {ui.panel === 'constellation' && <Constellation />}
      {ui.panel === 'awards' && <Awards />}
      {ui.panel === 'capsule' && <Capsule />}
      {ui.panel === 'search' && <Search />}
      {ui.panel === 'finale' && <Finale key={ui.finaleRun} />}
    </>
  );
}

function Shell({
  title,
  children,
  wide,
}: {
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current?.contains(document.activeElement)) ref.current?.focus();
  }, []);
  return (
    <div className="roof-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`roof-panel${wide ? ' is-wide' : ''}`} ref={ref} tabIndex={-1}>
        <h2 className="roof-title">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function CloseButton({ label }: { label: string }) {
  return (
    <button type="button" className="roof-close" onClick={closePanel}>
      {label}
    </button>
  );
}

function MemberCard({ id }: { id: string }) {
  const { from } = useRoofUi();
  const m = memberById(id);
  if (!m) return null;
  const name = shownName(m);
  const quote = shownQuote(m);
  const line = shownOneLiner(m);
  return (
    <Shell title={name ?? PRIVATE_LABEL}>
      <div className="roof-card">
        <span className={`roof-badge${name ? '' : ' is-private'}`}>{initialsOf(m)}</span>
        <p className="roof-pod">{m.desk}</p>
        {!name && <p>{t('roof.card.privateNote')}</p>}
        {line && <p className="roof-line">{line}</p>}
        {name && (
          <p>
            <strong>{t('roof.card.memory')}: </strong>
            {quote ?? t('roof.card.noMemory')}
          </p>
        )}
        {m.award && m.consent.quote && (
          <p>
            <strong>{t('roof.card.award')}: </strong>
            {m.award}
          </p>
        )}
      </div>
      <CloseButton label={from ? t('roof.card.back') : t('roof.card.close')} />
    </Shell>
  );
}

function Constellation() {
  const pods = useMemo(() => {
    const map = new Map<string, BatchMember[]>();
    for (const m of roofMembers) map.set(m.desk, [...(map.get(m.desk) ?? []), m]);
    return [...map.entries()];
  }, []);
  return (
    <Shell title={t('roof.constellation.title')} wide>
      <p className="roof-hint">{t('roof.constellation.hint')}</p>
      <svg
        className="roof-sky"
        viewBox="0 0 800 400"
        role="group"
        aria-label={t('roof.constellation.title')}
      >
        {pods.map(([desk, list], pi) => {
          const cx = 100 + (pi % 4) * 200;
          const cy = 100 + Math.floor(pi / 4) * 200;
          return (
            <g key={desk}>
              <text x={cx} y={cy + 78} textAnchor="middle" className="roof-pod-label">
                {desk}
              </text>
              {list.map((m, i) => {
                const a = (i / list.length) * Math.PI * 2 + pi;
                const x = cx + Math.cos(a) * 46;
                const y = cy + Math.sin(a) * 46;
                const name = shownName(m) ?? PRIVATE_LABEL;
                return (
                  <g
                    key={m.id}
                    className="roof-star"
                    tabIndex={0}
                    role="button"
                    aria-label={t('roof.constellation.star', { name, pod: desk })}
                    onClick={() => openCard(m.id, 'constellation')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openCard(m.id, 'constellation');
                      }
                    }}
                  >
                    <circle cx={x} cy={y} r={11} />
                    <title>{name}</title>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      <CloseButton label={t('roof.constellation.close')} />
    </Shell>
  );
}

function Awards() {
  const list = awardedMembers(roofMembers);
  return (
    <Shell title={t('roof.awards.title')}>
      <p className="roof-hint">{t('roof.awards.intro')}</p>
      {list.length === 0 ? (
        <p>{t('roof.awards.empty')}</p>
      ) : (
        <ul className="roof-awards">
          {list.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => openCard(m.id, 'awards')}>
                <strong>{m.award}</strong>
                <span>{shownName(m) ?? PRIVATE_LABEL}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <CloseButton label={t('roof.awards.close')} />
    </Shell>
  );
}

function download(text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'time-capsule-2031.txt';
  a.click();
  URL.revokeObjectURL(url);
}

function Capsule() {
  const [note, setNote] = useState<CapsuleNote | undefined>(() =>
    loadNote(typeof localStorage === 'undefined' ? undefined : localStorage),
  );
  const [draft, setDraft] = useState('');
  const [now] = useState(() => Date.now());
  const onSeal = () => {
    const n = seal(draft, Date.now());
    if (!n) return;
    saveNote(typeof localStorage === 'undefined' ? undefined : localStorage, n);
    setNote(n);
  };
  return (
    <Shell title={t('roof.capsule.title')}>
      {!note ? (
        <>
          <p className="roof-hint">{t('roof.capsule.intro')}</p>
          <textarea
            className="roof-textarea"
            value={draft}
            maxLength={MAX_NOTE}
            placeholder={t('roof.capsule.placeholder')}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={t('roof.capsule.title')}
          />
          <p className="roof-hint">
            {t('roof.capsule.count', { n: clean(draft).length, max: MAX_NOTE })}
          </p>
          <button type="button" className="roof-primary" disabled={!clean(draft)} onClick={onSeal}>
            {t('roof.capsule.seal')}
          </button>
        </>
      ) : (
        <>
          <p>{t('roof.capsule.sealed')}</p>
          <p className="roof-hint">{t('roof.capsule.days', { n: daysUntilOpen(now) })}</p>
          {canOpen(now) && (
            <>
              <p>{t('roof.capsule.open')}</p>
              <blockquote className="roof-note">{note.text}</blockquote>
            </>
          )}
          <button
            type="button"
            className="roof-primary"
            onClick={() => download(toText(note, t('roof.capsule.exportHeader')))}
          >
            {t('roof.capsule.export')}
          </button>
        </>
      )}
      <CloseButton label={t('roof.capsule.close')} />
    </Shell>
  );
}

function Search() {
  const [q, setQ] = useState('');
  const results = useMemo(() => searchMembers(roofMembers, q), [q]);
  const go = (m: BatchMember) => {
    requestTeleportTo(m.id);
    openCard(m.id);
  };
  return (
    <Shell title={t('roof.search.title')}>
      <input
        className="roof-input"
        value={q}
        autoFocus
        placeholder={t('roof.search.placeholder')}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[0]) go(results[0]);
        }}
        aria-label={t('roof.search.title')}
      />
      {q.trim() === '' ? (
        <p className="roof-hint">{t('roof.search.hint')}</p>
      ) : results.length === 0 ? (
        <p className="roof-hint">{t('roof.search.none')}</p>
      ) : (
        <ul className="roof-awards">
          {results.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => go(m)}>
                <strong>{shownName(m)}</strong>
                <span>{m.desk}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <CloseButton label={t('roof.search.close')} />
    </Shell>
  );
}

function Finale() {
  const lines = copy.all('roof.finale.lines');
  const [shown, setShown] = useState(reduced() ? lines.length : 1);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (shown >= lines.length) return;
    const id = window.setInterval(() => setShown((n) => Math.min(lines.length, n + 1)), 1800);
    return () => window.clearInterval(id);
  }, [shown, lines.length]);

  useEffect(() => {
    const c = canvas.current;
    const g = c?.getContext('2d');
    if (!c || !g || reduced()) return;
    c.width = c.clientWidth || 800;
    c.height = c.clientHeight || 500;
    let ps: Particle[] = spawnConfetti(c.width, rng(Date.now() & 0xffff));
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ps = stepConfetti(ps, dt, c.height);
      g.clearRect(0, 0, c.width, c.height);
      for (const p of ps) {
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.angle);
        g.fillStyle = `hsl(${p.hue} 85% 60%)`;
        g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        g.restore();
      }
      if (ps.length > 0) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className="roof-backdrop roof-finale"
      role="dialog"
      aria-modal="true"
      aria-label={t('roof.finale.title')}
    >
      <canvas ref={canvas} className="roof-confetti" aria-hidden="true" />
      <div className="roof-panel">
        <h2 className="roof-title">{t('roof.finale.title')}</h2>
        <div aria-live="polite">
          {lines.slice(0, shown).map((l, i) => (
            <p key={i} className="roof-finale-line">
              {l}
            </p>
          ))}
        </div>
        <div className="roof-row">
          <button type="button" onClick={() => openPanel('finale')}>
            {t('roof.finale.again')}
          </button>
          <button type="button" className="roof-primary" onClick={closePanel}>
            {t('roof.finale.close')}
          </button>
        </div>
      </div>
    </div>
  );
}
