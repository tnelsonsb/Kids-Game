import { Capacitor } from '@capacitor/core';
import type { AudioService } from '../services/audio/AudioService';

/**
 * In the iPad app, music and the hello start by themselves when the game opens: the app is
 * allowed to play sound without a tap (Capacitor switches that rule off).
 * The website isn't: Safari insists on a tap there, so this does nothing and the first tap
 * starts the sound (firstTapUnlock.ts, which the app keeps too, as a backup).
 *
 * Call it after the saved settings are loaded, so the volumes are right from the first note.
 */
export function startSoundAtLaunch(audio: AudioService): void {
  if (Capacitor.isNativePlatform()) audio.startWithoutTap();
}
