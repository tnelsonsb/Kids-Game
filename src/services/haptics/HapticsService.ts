export type HapticKind = 'light' | 'medium' | 'success';

/**
 * Little buzzes for touch feedback.
 * Note: iPads have no vibration motor and Safari can't vibrate, so on the iPad
 * this does nothing. It's here so the native iPhone version can use
 * @capacitor/haptics later without touching game code.
 */
export interface HapticsService {
  play(kind: HapticKind): void;
}
