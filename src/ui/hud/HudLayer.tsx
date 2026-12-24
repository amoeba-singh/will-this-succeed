import { useEffect, useState } from 'react';
import { NpcDialog } from '@/core/npc/NpcDialog';
import { useTalk } from '@/core/npc/npcUi';
import { useBrand } from '@/config/useBrand';
import type { SceneId } from '@/contracts';
import { formatClock, useWorldTime } from '@/core/clock';
import { t } from '@/core/copy';
import { useGameStore } from '@/core/store';
import { Logo } from '@/ui/brand/Logo';
import { ActivityHost } from '@/ui/dialogs/ActivityHost';
import { Toasts } from '@/ui/dialogs/ToastHost';
import { HelpPanel } from '@/ui/help/HelpPanel';
import { Minimap } from '@/ui/minimap/MinimapView';
import { PassportBooklet } from '@/ui/passport/PassportBooklet';
import { PhotoBar } from '@/ui/photo/PhotoMode';
import { usePhotoHotkey } from '@/ui/photo/usePhotoHotkey';
import { stampProgress } from '@/ui/passport/passport';
import { useJournal } from '@/core/journal';
import { trackedQuest } from '@/core/quests';
import { TouchControls } from '@/ui/mobile/TouchControls';
import { useTouchUi } from '@/ui/mobile/useTouchUi';
import { EventsHost } from './EventsHost';
import './hud.css';

/** Journey screens that have their own full-screen UI and should not show the in-world HUD. */
const HUD_HIDDEN_SCENES: readonly SceneId[] = [
  'landing',
  'stationPicker',
  'avatar',
  'platform',
  'train',
];

const WALK_TIP_MS = 12000;

/** D-01 HUD shell: brand, location, world clock, passport; walk tip; toasts; modals. */
export function HudLayer() {
  const { projectName, batchName } = useBrand();
  const scene = useGameStore((s) => s.scene);
  const floor = useGameStore((s) => s.floor);
  const stamps = useGameStore((s) => s.stamps);
  const setPassportOpen = useGameStore((s) => s.setPassportOpen);
  const setHelpOpen = useGameStore((s) => s.setHelpOpen);
  const setPhotoMode = useGameStore((s) => s.setPhotoMode);
  const photoMode = useGameStore((s) => s.photoMode);
  const talking = useTalk() !== undefined;
  const touchUi = useTouchUi();
  const event = useGameStore((s) => s.activeEvent);
  const tracked = trackedQuest(useJournal());
  usePhotoHotkey();
  const hours = useWorldTime();
  const [tipVisible, setTipVisible] = useState(true);

  useEffect(() => {
    const id = window.setTimeout(() => setTipVisible(false), WALK_TIP_MS);
    return () => window.clearTimeout(id);
  }, []);

  if (HUD_HIDDEN_SCENES.includes(scene)) return null;
  if (photoMode)
    return (
      <div className="hud-root">
        <PhotoBar />
      </div>
    );

  const location =
    scene === 'tower' ? t(`tower.floors.${floor ?? 'G'}`) : t(`ui.hud.here.${scene}`);
  const progress = stampProgress(stamps);

  return (
    <div className="hud-root">
      <header className="hud-top">
        <div className="hud-brand">
          <Logo />
          <span>
            {projectName}
            <small>{batchName.toUpperCase()}</small>
          </span>
        </div>
        <div className="hud-centre">
          <span className="hud-location">{location}</span>
          <span className="hud-clock">{formatClock(hours)}</span>
          {event && <span className="hud-event">{t(`events.${event}.name`)}</span>}
        </div>
        <div className="hud-actions">
          <button
            className="hud-button"
            type="button"
            onClick={() => setPassportOpen(true)}
            aria-label={t('ui.hud.passport')}
          >
            <kbd>P</kbd> {t('ui.hud.passport')}{' '}
            <span className="hud-stamps">
              {t('ui.hud.stamps', { n: progress.have, total: progress.total })}
            </span>
          </button>
          <button className="hud-button" type="button" onClick={() => setHelpOpen(true)}>
            <kbd>H</kbd> {t('ui.hud.help')}
          </button>
          <button className="hud-button" type="button" onClick={() => setPhotoMode(true)}>
            <kbd>O</kbd> {t('ui.hud.photo')}
          </button>
        </div>
      </header>
      <p className="sr-only" role="status" aria-live="polite">
        {t('ui.sr.arrived', { place: location })}
      </p>
      {tipVisible && !talking && <p className="hud-tip">{t('ui.hud.walkTip')}</p>}
      {tracked && (
        <p className="hud-quest">
          <b>{t('quests.tracker.label')}</b> {t(`quests.${tracked.quest}.${tracked.stage}`)}
        </p>
      )}
      <EventsHost />
      <Toasts />
      <Minimap />
      {touchUi && !talking && <TouchControls />}
      <NpcDialog />
      <PassportBooklet />
      <HelpPanel />
      <ActivityHost />
    </div>
  );
}
