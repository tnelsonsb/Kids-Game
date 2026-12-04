import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import type { HapticKind, HapticsService } from './HapticsService';

/**
 * App Store version: real little buzzes on an iPhone. (iPads have no vibration motor,
 * so on the iPad this simply does nothing, and that's fine.)
 */
export class NativeHaptics implements HapticsService {
  play(kind: HapticKind): void {
    const done = kind === 'success'
      ? Haptics.notification({ type: NotificationType.Success })
      : Haptics.impact({ style: kind === 'light' ? ImpactStyle.Light : ImpactStyle.Medium });
    done.catch(() => {
      /* no motor: ignore */
    });
  }
}
