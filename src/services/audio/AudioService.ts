export interface PlaySfxOptions {
  /** 1 = normal. 2 = one octave higher. Handy for rising "count" notes. */
  pitch?: number;
  /** Extra volume multiplier, 0..1. */
  volume?: number;
}

/**
 * All game sound goes through here: effects, music, and recorded voice clips.
 * Scenes only ever use sound *ids* from src/manifests/audio.ts, never files.
 */
export interface AudioService {
  /** Must be called inside the first tap (iOS rule). Safe to call again any time. */
  unlock(): void;
  readonly unlocked: boolean;

  /**
   * The iPad app only: start the sound right away, without a tap. On a muted iPad it stays
   * quiet until the first tap (unlock). Also keeps a closer eye on the sound afterwards:
   * if it doesn't come back after the app was in the background, it is set up again.
   */
  startWithoutTap(): void;
  /**
   * After startWithoutTap: waits up to `timeoutMs` for the sound to be running.
   * On the website the answer comes at once, because waiting without a tap is pointless there.
   */
  whenRunning(timeoutMs: number): Promise<boolean>;

  playSfx(id: string, options?: PlaySfxOptions): void;

  /** Starts a music loop, crossfading from whatever is playing. Same id = no-op. */
  playMusic(id: string): void;
  stopMusic(): void;

  /** Lowers the music while a voice is talking. */
  duckMusic(ducked: boolean): void;

  /** Plays a recorded clip (e.g. a voice line). Resolves when it ends or is stopped. */
  playClip(url: string): Promise<void>;
  stopClip(): void;
  /** For the ?debug box: how many voice clips are in memory, and how much they take. */
  clipMemory(): { count: number; bytes: number };

  setMusicVolume(volume: number): void;
  setSfxVolume(volume: number): void;
}
