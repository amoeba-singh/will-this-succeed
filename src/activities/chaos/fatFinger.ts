import { rng, shuffled } from '../charts/toolkit';

/** Fat Finger (C-13): spot the order ticket that matches what the client actually asked for. */
export interface Ticket {
  side: 'Buy' | 'Sell';
  qty: number;
  price: number;
}

export type Slip = 'extra-zero' | 'dropped-zero' | 'decimal' | 'side-flip';
export const SLIPS: readonly Slip[] = ['extra-zero', 'dropped-zero', 'decimal', 'side-flip'];

export interface FatFingerRound {
  intent: Ticket;
  tickets: Ticket[];
  correct: number;
  /** The slips used for the wrong tickets, for the explanation. */
  slips: Slip[];
}

export const ROUNDS = 8;
export const SECONDS = 8;
export const POINTS = 100;
export const SPEED_BONUS = 50;

export function applySlip(t: Ticket, slip: Slip): Ticket {
  switch (slip) {
    case 'extra-zero':
      return { ...t, qty: t.qty * 10 };
    case 'dropped-zero':
      return { ...t, qty: Math.max(t.qty / 10, 1) };
    case 'decimal':
      return { ...t, price: Math.round((t.price / 10) * 100) / 100 };
    case 'side-flip':
      return { ...t, side: t.side === 'Buy' ? 'Sell' : 'Buy' };
  }
}

export const formatTicket = (t: Ticket): string => `${t.side} ${t.qty} @ ${t.price.toFixed(2)}`;
export const sameTicket = (a: Ticket, b: Ticket): boolean =>
  a.side === b.side && a.qty === b.qty && a.price === b.price;

export function buildRounds(seed: number, n = ROUNDS): FatFingerRound[] {
  const r = rng(seed);
  const QTYS = [50, 100, 200, 250, 500];
  return Array.from({ length: n }, () => {
    const intent: Ticket = {
      side: r() < 0.5 ? 'Buy' : 'Sell',
      qty: QTYS[Math.floor(r() * QTYS.length)]!,
      price: 100 + Math.floor(r() * 1800) / 2,
    };
    const slips = shuffled(SLIPS, r).slice(0, 2);
    const wrong = slips.map((s) => applySlip(intent, s));
    const order = shuffled([intent, ...wrong], r);
    return {
      intent,
      tickets: order,
      correct: order.findIndex((t) => sameTicket(t, intent)),
      slips,
    };
  });
}

/** Points for an answer: full marks for correct, plus a bonus for the time left. */
export function scoreAnswer(correct: boolean, secondsLeft: number): number {
  if (!correct) return 0;
  return POINTS + Math.round((SPEED_BONUS * Math.max(0, Math.min(secondsLeft, SECONDS))) / SECONDS);
}

export const maxScore = (n = ROUNDS): number => n * (POINTS + SPEED_BONUS);
