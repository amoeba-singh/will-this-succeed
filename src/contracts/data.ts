// Shared contract. TYPES ONLY. Shapes of the JSON data files and the browser save.
import type { FloorId } from './ids';

export interface Station {
  id: string;
  name: string;
  line: 'western' | 'central' | 'harbour' | 'metro' | 'other';
  order: number;
  rideMinutesToGoregaon: number;
  interchange?: string;
  /** Must stay false until a human checks it against official timetables. */
  verified: boolean;
}

export interface AvatarConfig {
  body: number;
  skin: number;
  hairStyle: number;
  hairColor: number;
  outfit: 'shirt' | 'kurta' | 'hoodie' | 'saree' | 'blazer';
  lanyard: string;
  accessories: { backpack: boolean; specs: boolean; tie: boolean; chai: boolean };
}

export interface BatchMember {
  id: string;
  name: string;
  nickname?: string;
  desk: string;
  rotation?: string;
  oneLiner?: string;
  favouriteMemory?: string;
  award?: string;
  photo?: string;
  avatarConfig?: AvatarConfig;
  /** Every flag must be true to display the matching field. */
  consent: { name: boolean; photo: boolean; quote: boolean };
}

export interface QuizQuestion {
  id: string;
  round: 'basics' | 'indian' | 'rapid' | 'acronym';
  difficulty: 1 | 2 | 3;
  text: string;
  options: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  explanation: string;
  wrongLine: string;
  tags: string[];
  /** Must stay false until a human fact-checks it. */
  verified: boolean;
}

export interface PlayerSave {
  avatar: AvatarConfig;
  homeStation?: string;
  stamps: FloorId[];
  fnoWallet: number;
  nickname?: string;
  lastFloor?: FloorId;
  settings: { quality: 'low' | 'med' | 'high' };
  commuteSeen: boolean;
}
