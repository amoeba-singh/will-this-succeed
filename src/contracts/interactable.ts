// Shared contract. TYPES ONLY.
import type { Vec3 } from './ids';

export interface Interactable {
  id: string;
  position: Vec3;
  /** Metres. */
  radius: number;
  /** Shown as the action verb in the E prompt: "TALK", "RIDE", "ENTER". */
  verb: string;
  /** Object name shown in the E prompt. */
  label: string;
  onInteract: () => void;
}
