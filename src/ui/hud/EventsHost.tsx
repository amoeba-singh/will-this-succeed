import { useEffect } from 'react';
import { getWorldDay, getWorldHours } from '@/core/clock';
import { t } from '@/core/copy';
import { useGameStore } from '@/core/store';
import { activeEvent, daySeed, readEventParam } from '@/core/worldEvents';
import { toast } from '@/ui/dialogs/toasts';

/** True while the monsoon event, not the Help toggle, is what switched the rain on. */
let rainFromEvent = false;

/** Watches the world clock and starts or ends events. Renders nothing. */
export function EventsHost() {
  useEffect(() => {
    const forced = readEventParam(window.location.search);
    const check = () => {
      const store = useGameStore.getState();
      const next = activeEvent(getWorldHours(), daySeed(new Date(), getWorldDay()), forced);
      const prev = store.activeEvent;
      if (next === prev) return;
      store.setActiveEvent(next);
      if (prev) {
        toast(t(`events.${prev}.end`));
        if (prev === 'monsoon' && rainFromEvent) {
          store.setRaining(false);
          rainFromEvent = false;
        }
      }
      if (next) {
        toast(t(`events.${next}.start`), 'success');
        if (next === 'monsoon' && !store.raining) {
          store.setRaining(true);
          rainFromEvent = true;
        }
      }
    };
    check();
    const id = window.setInterval(check, 1000);
    return () => window.clearInterval(id);
  }, []);
  return null;
}
