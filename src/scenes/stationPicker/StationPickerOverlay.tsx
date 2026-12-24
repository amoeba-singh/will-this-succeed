import { useMemo, useState } from 'react';
import { t } from '@/core/copy';
import { goToScene } from '@/core/sceneManager';
import { useGameStore } from '@/core/store';
import { LINES, findStation, rideSeconds, searchStations, stationsOnLine } from './stationData';
import type { Line } from './stationData';
import './picker.css';

/** DOM layer of the station picker: choose a line or search, pick a station, confirm. */
export default function StationPickerOverlay() {
  const savedId = useGameStore((s) => s.homeStation);
  const setHomeStation = useGameStore((s) => s.setHomeStation);
  const transitioning = useGameStore((s) => s.transitioning);

  const saved = findStation(savedId);
  const [title] = useState(() => t('journey.picker.title'));
  const [selectedId, setSelectedId] = useState<string | undefined>(saved?.id);
  const [line, setLine] = useState<Line>(saved?.line ?? 'western');
  const [query, setQuery] = useState('');

  const selected = findStation(selectedId);
  const results = useMemo(() => searchStations(query), [query]);
  const lineStations = useMemo(() => stationsOnLine(line), [line]);
  const searching = query.trim() !== '';

  const choose = (id: string) => {
    const s = findStation(id);
    if (!s) return;
    setSelectedId(s.id);
    setLine(s.line);
  };

  const confirm = () => {
    if (!selected) return;
    setHomeStation(selected.id);
    void goToScene('avatar');
  };

  return (
    <main className="picker">
      <button
        type="button"
        className="picker-back"
        disabled={transitioning}
        onClick={() => void goToScene('landing')}
      >
        {t('journey.picker.back')}
      </button>

      <section className="picker-panel" aria-labelledby="picker-title">
        <h1 id="picker-title" className="picker-title">
          {title}
        </h1>
        <p className="picker-sub">{t('journey.picker.sub')}</p>
        {saved && selectedId === saved.id && (
          <p className="picker-welcome" role="status">
            {t('journey.picker.welcomeBack', { station: saved.name })}
          </p>
        )}

        <label className="picker-label" htmlFor="picker-search">
          {t('journey.picker.searchLabel')}
        </label>
        <input
          id="picker-search"
          className="picker-search"
          type="search"
          autoComplete="off"
          autoFocus
          maxLength={40}
          placeholder={t('journey.picker.searchPlaceholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            const first = results[0];
            if (e.key === 'Enter' && first) {
              choose(first.id);
              setQuery('');
            }
          }}
        />

        {!searching && (
          <div className="picker-tabs" role="tablist" aria-label="Line">
            {LINES.map((l) => (
              <button
                key={l}
                type="button"
                role="tab"
                aria-selected={l === line}
                className="picker-tab"
                onClick={() => setLine(l)}
              >
                {t(`journey.picker.lines.${l}`)}
              </button>
            ))}
          </div>
        )}
        {!searching && <p className="picker-blurb">{t(`journey.picker.lineBlurb.${line}`)}</p>}

        <ul className="picker-list" aria-label="Stations">
          {searching && results.length === 0 && (
            <li className="picker-empty">{t('journey.picker.noResults')}</li>
          )}
          {(searching ? results : lineStations).map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="picker-item"
                aria-pressed={s.id === selectedId}
                ref={(el) => {
                  if (el && s.id === selectedId) el.scrollIntoView?.({ block: 'nearest' });
                }}
                onClick={() => {
                  choose(s.id);
                  setQuery('');
                }}
              >
                <span>{s.name}</span>
                {searching && (
                  <span className="picker-item-line">{t(`journey.picker.lines.${s.line}`)}</span>
                )}
              </button>
            </li>
          ))}
        </ul>

        <div className="picker-confirm">
          {selected ? (
            <p className="picker-chosen" role="status">
              <span className="picker-chosen-label">{t('journey.picker.chosen')}</span>
              <strong>{selected.name}</strong>
              <span>
                {selected.rideMinutesToGoregaon === 0
                  ? t('journey.picker.rideZero')
                  : t('journey.picker.ride', { minutes: selected.rideMinutesToGoregaon })}
                {selected.interchange
                  ? `. ${t('journey.picker.interchange', { station: selected.interchange })}`
                  : ''}
                {` (~${rideSeconds(selected)} s on screen)`}
              </span>
            </p>
          ) : (
            <p className="picker-chosen picker-chosen-empty">{t('journey.picker.confirmNone')}</p>
          )}
          <button
            type="button"
            className="picker-cta"
            disabled={!selected || transitioning}
            onClick={confirm}
          >
            {t('journey.picker.confirm')}
            <span aria-hidden="true">→</span>
          </button>
          <p className="picker-note">{t('journey.picker.approx')}</p>
        </div>
      </section>
    </main>
  );
}
