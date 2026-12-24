import { t } from './copy';
import { getJournal, updateJournal } from './journal';
import { setLine } from './npc/npcUi';
import {
  QUESTS,
  acceptQuest,
  completeQuest,
  giveItem,
  orderResult,
  type QuestAction,
  type QuestId,
} from './quests';
import { toast } from '@/ui/dialogs/toasts';

const people = (q: QuestId) => t(`quests.people.${q}`);

/** Runs the dialog button: accept a quest or hand the item over. */
export function runQuestAction(action: QuestAction): void {
  const q = action.quest;
  if (action.kind === 'accept') {
    updateJournal((j) => acceptQuest(j, q));
    toast(t(`quests.${q}.start`), 'success');
    setLine(t(`quests.${q}.hint`));
    return;
  }
  updateJournal((j) => completeQuest(j, q));
  toast(t(`quests.${q}.done`), 'success');
  setLine(t(`quests.${q}.ready`));
}

/**
 * Ordering at a cafeteria counter or the chai point. The player eats it there, unless a quest
 * wants it: then it is packed to carry.
 */
export function orderAt(counter: string, flavour: string): void {
  const result = orderResult(counter, getJournal());
  if (result.kind === 'pack') {
    updateJournal((j) => giveItem(j, result.item));
    const quest = QUESTS.find((x) => x.item === result.item)!;
    toast(
      t('quests.order.pack', { item: t(`quests.items.${result.item}`), who: people(quest.id) }),
      'success',
    );
    return;
  }
  updateJournal((j) => ({ ...j, meals: j.meals + 1 }));
  toast(`${flavour} · ${t('quests.order.count', { n: getJournal().meals })}`);
}

/** Picks the whistle up off the road. */
export function pickUpWhistle(): void {
  updateJournal((j) => giveItem(j, 'whistle'));
  toast(t('quests.whistle.found'), 'success');
}
