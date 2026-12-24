import { useEffect, useRef, useState } from 'react';
import { t } from '@/core/copy';
import { triggerInteract, useCurrentInteractable } from '@/core/interactables';
import { releaseStick, setStick, setTouchRun } from '@/core/player/touchInput';
import { useGameStore } from '@/core/store';
import './touch.css';

const RADIUS = 56;

/** Joystick (up walks, sideways turns), an Interact button and a Run toggle. */
export function TouchControls() {
  const live = useGameStore((s) => s.controlsEnabled && !s.transitioning);
  const [running, setRunning] = useState(false);
  const [knob, setKnob] = useState<[number, number]>([0, 0]);
  const origin = useRef<[number, number] | null>(null);
  const current = useCurrentInteractable();

  useEffect(() => {
    if (!live) {
      releaseStick();
      origin.current = null;
    }
    return () => {
      releaseStick();
      setTouchRun(false);
    };
  }, [live]);

  const move = (e: React.PointerEvent) => {
    const o = origin.current;
    if (!o) return;
    let dx = (e.clientX - o[0]) / RADIUS;
    let dy = (e.clientY - o[1]) / RADIUS;
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    setStick(dx, dy);
    setKnob([dx * RADIUS, dy * RADIUS]);
  };

  if (!live) return null;
  return (
    <>
      <div
        className="touch-stick"
        role="group"
        aria-label={t('ui.touch.stick')}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const r = e.currentTarget.getBoundingClientRect();
          origin.current = [r.left + r.width / 2, r.top + r.height / 2];
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={() => {
          origin.current = null;
          releaseStick();
          setKnob([0, 0]);
        }}
        onPointerCancel={() => {
          origin.current = null;
          releaseStick();
          setKnob([0, 0]);
        }}
      >
        <span
          className="touch-knob"
          style={{ transform: `translate(${knob[0]}px, ${knob[1]}px)` }}
        />
      </div>
      <div className="touch-buttons">
        <button
          type="button"
          className={`touch-btn touch-interact${current ? ' is-ready' : ''}`}
          onClick={triggerInteract}
        >
          {current ? current.verb : t('ui.touch.interact')}
        </button>
        <button
          type="button"
          className={`touch-btn${running ? ' is-on' : ''}`}
          aria-pressed={running}
          onClick={() => {
            setRunning(!running);
            setTouchRun(!running);
          }}
        >
          {t('ui.touch.run')}
        </button>
      </div>
    </>
  );
}
