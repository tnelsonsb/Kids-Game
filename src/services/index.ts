/**
 * THE ONE PLACE where the game picks its platform services.
 *
 * Going native with Capacitor later = write NativeStorage, NativeHaptics, etc.
 * (same interfaces) and choose them here, for example with
 * `Capacitor.isNativePlatform()`. Nothing else in the game needs to change.
 */
import { AUDIO_MANIFEST } from '../manifests/audio';
import type { AudioService } from './audio/AudioService';
import { WebAudioService } from './audio/WebAudioService';
import type { HapticsService } from './haptics/HapticsService';
import { WebHaptics } from './haptics/WebHaptics';
import { SettingsService } from './settings/SettingsService';
import type { SpeechService } from './speech/SpeechService';
import { WebSpeech } from './speech/WebSpeech';
import type { StorageService } from './storage/StorageService';
import { WebStorage } from './storage/WebStorage';

export interface Services {
  storage: StorageService;
  settings: SettingsService;
  audio: AudioService;
  speech: SpeechService;
  haptics: HapticsService;
}

export function createServices(): Services {
  const storage = new WebStorage();
  return {
    storage,
    settings: new SettingsService(storage),
    audio: new WebAudioService(AUDIO_MANIFEST),
    speech: new WebSpeech(),
    haptics: new WebHaptics(),
  };
}
