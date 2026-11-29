import type { PlayTimer } from '../core/parental/PlayTimer';
import type { SaveData } from '../core/save/SaveData';
import type { VoicePlayer } from '../core/voice/VoicePlayer';
import type { Insets } from '../platform/safeArea';
import type { Services } from '../services';

/**
 * The shared "toolbox" every scene can reach with `import { app } from '.../app/context'`.
 * It is filled in once at startup by src/main.ts.
 */
export interface AppContext extends Services {
  voice: VoicePlayer;
  save: SaveData;
  safeArea: Insets;
  version: string;
  playTimer: PlayTimer;
  /** Live status shown on the parent screen. */
  status: { offline: string };
}

export const app = {} as AppContext;
