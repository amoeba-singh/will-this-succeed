import { useEffect } from 'react';
import { t } from '../copy';
import { useFreezeWhile } from '@/ui/help/modalFreeze';
import { useJournal } from '../journal';
import { runQuestAction } from '../questActions';
import { questAction } from '../quests';
import { endTalk, nextLine, useTalk } from './npcUi';
import './npc.css';

/** Speech bubble shown while the player talks to an NPC. Esc or "Bye" ends it. */
export function NpcDialog() {
  const talk = useTalk();
  const journal = useJournal();
  const action = talk ? questAction(talk.id, journal) : undefined;
  useFreezeWhile(talk !== undefined);

  useEffect(() => {
    if (!talk) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') endTalk();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [talk]);

  if (!talk) return null;
  return (
    <div className="npc-dialog" role="dialog" aria-label={talk.name}>
      <p className="npc-name">
        {talk.name} <small>{talk.role}</small>
      </p>
      <p className="npc-line">{talk.line}</p>
      <div className="npc-actions">
        {action && (
          <button
            type="button"
            className="npc-quest"
            autoFocus
            onClick={() => runQuestAction(action)}
          >
            {t(`quests.${action.quest}.${action.kind === 'accept' ? 'accept' : 'hand'}`)}
          </button>
        )}
        <button type="button" onClick={nextLine}>
          {t('npc.ui.more')}
        </button>
        <button type="button" className="npc-bye" autoFocus={!action} onClick={endTalk}>
          {t('npc.ui.bye')}
        </button>
      </div>
    </div>
  );
}
