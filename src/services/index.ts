/**
 * THE ONE PLACE where the game picks its platform services.
 *
 * In the App Store app (Capacitor) saves and buzzes use the iPad's own native versions;
 * on the website they use the browser's. Sound and voice use Web Audio in both (it works
 * the same inside the app). Nothing else in the game knows the difference.
 */
import { Capacitor } from '@capacitor/core';
import { AUDIO_MANIFEST } from '../manifests/audio';
import type { AudioService } from './audio/AudioService';
import { WebAudioService } from './audio/WebAudioService';
import type { HapticsService } from './haptics/HapticsService';
import { NativeHaptics } from './haptics/NativeHaptics';
import { WebHaptics } from './haptics/WebHaptics';
import { SettingsService } from './settings/SettingsService';
import type { SpeechService } from './speech/SpeechService';
import { WebSpeech } from './speech/WebSpeech';
import type { StorageService } from './storage/StorageService';
import { NativeStorage } from './storage/NativeStorage';
import { WebStorage } from './storage/WebStorage';

export interface Services {
  storage: StorageService;
  settings: SettingsService;
  audio: AudioService;
  speech: SpeechService;
  haptics: HapticsService;
}

export function createServices(): Services {
  const native = Capacitor.isNativePlatform();
  const storage = native ? new NativeStorage() : new WebStorage();
  return {
    storage,
    settings: new SettingsService(storage),
    audio: new WebAudioService(AUDIO_MANIFEST),
    speech: new WebSpeech(),
    haptics: native ? new NativeHaptics() : new WebHaptics(),
  };
}
