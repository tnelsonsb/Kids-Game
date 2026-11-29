import type { HapticKind, HapticsService } from './HapticsService';

const PATTERNS: Record<HapticKind, number | number[]> = {
  light: 8,
  medium: 18,
  success: [12, 40, 20],
};

/** Uses navigator.vibrate where it exists (some Android browsers); otherwise silent. */
export class WebHaptics implements HapticsService {
  private supported = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

  play(kind: HapticKind): void {
    if (!this.supported) return;
    // Browsers refuse vibration until a real tap has happened; don't even ask before then.
    const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (activation && !activation.hasBeenActive) return;
    try {
      navigator.vibrate(PATTERNS[kind]);
    } catch {
      /* ignore */
    }
  }
}
