import { triggerInteract, useCurrentInteractable } from './interactables';
import { useTouchUi } from '@/ui/mobile/useTouchUi';
import { useGameStore } from './store';
import './interact.css';

/** The "E  VERB  Label" chip shown near the bottom of the screen when something is in reach. */
export function InteractPrompt() {
  const item = useCurrentInteractable();
  const touch = useTouchUi();
  const photo = useGameStore((s) => s.photoMode);
  if (!item || photo) return null;
  return (
    <div
      className={`interact-prompt${touch ? ' is-touch' : ''}`}
      role={touch ? 'button' : 'status'}
      tabIndex={touch ? 0 : undefined}
      onClick={touch ? triggerInteract : undefined}
    >
      {!touch && <kbd>E</kbd>}
      <span className="interact-verb">{item.verb}</span>
      <span className="interact-label">{item.label}</span>
    </div>
  );
}
