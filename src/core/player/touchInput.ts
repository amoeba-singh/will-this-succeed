/**
 * Touch controls state. The on-screen joystick and buttons write here; the player controller
 * reads it next to the keyboard. Module state, because it changes every frame and React need
 * not render for it.
 */
export interface TouchState {
  /** True while a finger is on the joystick. */
  active: boolean;
  /** Analog turn, -1 (right) to 1 (left), the same sign as the left key. */
  turn: number;
  forward: boolean;
  back: boolean;
  run: boolean;
}

const touch: TouchState = { active: false, turn: 0, forward: false, back: false, run: false };

export const getTouch = (): TouchState => touch;

/** Dead zone before the stick counts, as a fraction of its radius. */
export const STICK_DEAD = 0.25;

/**
 * Turn a stick offset (dx right, dy down, both in -1..1) into turn and walk flags.
 * Up is forward, down is back, sideways turns in proportion.
 */
export function stickToControls(
  dx: number,
  dy: number,
): Pick<TouchState, 'turn' | 'forward' | 'back'> {
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const x = clamp(dx);
  const y = clamp(dy);
  const side = Math.abs(x) < STICK_DEAD ? 0 : (Math.abs(x) - STICK_DEAD) / (1 - STICK_DEAD);
  return {
    turn: -Math.sign(x) * side,
    forward: y < -STICK_DEAD,
    back: y > STICK_DEAD,
  };
}

export function setStick(dx: number, dy: number): void {
  Object.assign(touch, stickToControls(dx, dy), { active: true });
}

export function releaseStick(): void {
  touch.active = false;
  touch.turn = 0;
  touch.forward = false;
  touch.back = false;
}

export function setTouchRun(run: boolean): void {
  touch.run = run;
}

/** True on phones and tablets (coarse pointer), or with ?touch=1 for testing on a laptop. */
export function wantsTouchUi(search: string, coarse: boolean): boolean {
  return coarse || new URLSearchParams(search).get('touch') === '1';
}

export interface TouchHints {
  coarse: boolean;
  noHover: boolean;
  touchPoints: number;
  width: number;
}

/**
 * Best guess that there is no keyboard: a coarse pointer, or no hover, or a touch screen on a
 * narrow window. Laptops with touch screens and a mouse stay off until a finger actually touches.
 */
export function detectTouch(h: TouchHints): boolean {
  return h.coarse || h.noHover || (h.touchPoints > 0 && h.width < 1100);
}
