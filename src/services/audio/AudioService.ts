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

  playSfx(id: string, options?: PlaySfxOptions): void;

  /** Starts a music loop, crossfading from whatever is playing. Same id = no-op. */
  playMusic(id: string): void;
  stopMusic(): void;

  /** Lowers the music while a voice is talking. */
  duckMusic(ducked: boolean): void;

  /** Plays a recorded clip (e.g. a voice line). Resolves when it ends or is stopped. */
  playClip(url: string): Promise<void>;
  stopClip(): void;

  setMusicVolume(volume: number): void;
  setSfxVolume(volume: number): void;
}
