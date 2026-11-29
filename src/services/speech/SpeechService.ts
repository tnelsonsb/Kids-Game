/**
 * Text-to-speech. This is only the *placeholder* voice: the VoicePlayer
 * (src/core/voice) prefers a recorded clip and falls back to this when there
 * isn't one.
 */
export interface SpeechService {
  /** Must be called from inside a tap the first time (iOS rule). */
  unlock(): void;
  /** Resolves when finished speaking, or when cancelled. */
  speak(text: string): Promise<void>;
  cancel(): void;
  readonly available: boolean;
  /** Use this voice by name when it's installed ("" = choose automatically). */
  setPreferredVoice(name: string): void;
  /** Short description of the voice in use (shown in the ?debug box). */
  describe(): string;
}
