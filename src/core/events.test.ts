import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, on, resetEventBus } from './events';

afterEach(() => {
  resetEventBus();
  vi.restoreAllMocks();
});

describe('event bus', () => {
  it('delivers typed payloads to subscribers of that type only', () => {
    const stamped = vi.fn();
    const bell = vi.fn();
    on('passport.stamped', stamped);
    on('bell.rung', bell);

    emit({ type: 'passport.stamped', floor: '3' });

    expect(stamped).toHaveBeenCalledTimes(1);
    expect(stamped).toHaveBeenCalledWith({ type: 'passport.stamped', floor: '3' });
    expect(bell).not.toHaveBeenCalled();
  });

  it('stops delivering after unsubscribe', () => {
    const handler = vi.fn();
    const off = on('quiz.correct', handler);
    emit({ type: 'quiz.correct' });
    off();
    emit({ type: 'quiz.correct' });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('supports several listeners for one type', () => {
    const a = vi.fn();
    const b = vi.fn();
    on('photo.taken', a);
    on('photo.taken', b);
    emit({ type: 'photo.taken' });
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
  });

  it('does nothing when nobody listens', () => {
    expect(() => emit({ type: 'bell.rung' })).not.toThrow();
  });

  it('isolates a throwing listener from the others', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const good = vi.fn();
    on('trade.closed', () => {
      throw new Error('boom');
    });
    on('trade.closed', good);

    emit({ type: 'trade.closed', pnl: 120 });

    expect(good).toHaveBeenCalledWith({ type: 'trade.closed', pnl: 120 });
    expect(error).toHaveBeenCalledTimes(1);
  });

  it('allows a listener to unsubscribe itself while handling an event', () => {
    const calls: number[] = [];
    const off = on('emote.played', (e) => {
      calls.push(e.emote);
      off();
    });
    emit({ type: 'emote.played', emote: 1 });
    emit({ type: 'emote.played', emote: 2 });
    expect(calls).toEqual([1]);
  });
});
