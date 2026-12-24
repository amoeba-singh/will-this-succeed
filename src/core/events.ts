import type { GameEvent } from '@/contracts';

type EventType = GameEvent['type'];
type EventOf<T extends EventType> = Extract<GameEvent, { type: T }>;
type Handler<T extends EventType> = (event: EventOf<T>) => void;
type AnyHandler = (event: GameEvent) => void;

const listeners = new Map<EventType, Set<AnyHandler>>();

/**
 * Subscribe to one event type. Returns an unsubscribe function.
 * Emit freely even if nobody listens yet: audio and analytics will subscribe later.
 */
export function on<T extends EventType>(type: T, handler: Handler<T>): () => void {
  const set = listeners.get(type) ?? new Set<AnyHandler>();
  listeners.set(type, set);
  const wrapped = handler as unknown as AnyHandler;
  set.add(wrapped);
  return () => {
    set.delete(wrapped);
  };
}

/** Announce an event. A failing listener never stops the others. */
export function emit(event: GameEvent): void {
  const set = listeners.get(event.type);
  if (!set) return;
  for (const handler of [...set]) {
    try {
      handler(event);
    } catch (error) {
      console.error(`[events] listener for "${event.type}" threw`, error);
    }
  }
}

/** Test helper: drop every listener. */
export function resetEventBus(): void {
  listeners.clear();
}
