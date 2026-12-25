import type { AudioService } from '../../services/audio/AudioService';
import type { SettingsService } from '../../services/settings/SettingsService';
import type { SpeechService } from '../../services/speech/SpeechService';

/** A line's words: one sentence, or a few ways of saying it (one is picked at random). */
export type VoiceText = string | string[];

/** The clip id of a line's n-th way of saying it: "pizza.done", "pizza.done~2", ... */
export const variantId = (id: string, i: number): string => (i === 0 ? id : `${id}~${i + 1}`);

export interface SayOptions {
  /** Stop whatever is being said and say this now (default true). */
  interrupt?: boolean;
}

/**
 * Says voice lines by id. Prefers a recorded clip (src/assets/voice/<id>.m4a),
 * falls back to the device's text-to-speech. Music dips while it talks.
 */
export class VoicePlayer {
  private lines: Record<string, string[]> = {};
  /** Which way of saying each line was used last, so the same one isn't picked twice in a row. */
  private lastPick: Record<string, number> = {};
  private token = 0;
  private queue: Promise<void> = Promise.resolve();
  private speakingListeners = new Set<(speaking: boolean) => void>();
  private speaking = false;

  constructor(
    private audio: AudioService,
    private speech: SpeechService,
    private settings: SettingsService,
    private files: Record<string, string>,
  ) {}

  /** Activities call this to add their own lines. */
  register(lines: Record<string, VoiceText>): void {
    for (const [id, text] of Object.entries(lines)) this.lines[id] = Array.isArray(text) ? text : [text];
  }

  has(id: string): boolean {
    return id in this.lines || id in this.files;
  }

  /** The text that would be spoken for a line (with the name filled in). */
  text(id: string): string {
    return this.textOf(id, 0);
  }

  private textOf(id: string, i: number): string {
    const raw = this.lines[id]?.[i] ?? '';
    return fillName(raw, this.settings.get().childName.trim());
  }

  say(id: string, options: SayOptions = {}): Promise<void> {
    if (!this.settings.get().voiceEnabled) return Promise.resolve();
    if (!this.has(id)) {
      console.warn(`[voice] unknown line "${id}"`);
      return Promise.resolve();
    }
    if (options.interrupt ?? true) {
      this.stop();
      return this.play(id, ++this.token);
    }
    // Queue after whatever is currently playing.
    const myToken = this.token;
    this.queue = this.queue.then(() => (myToken === this.token ? this.play(id, myToken) : undefined));
    return this.queue;
  }

  sayNumber(n: number, options?: SayOptions): Promise<void> {
    return this.say(`number.${n}`, options);
  }

  stop(): void {
    this.token++;
    this.queue = Promise.resolve();
    this.audio.stopClip();
    this.speech.cancel();
    this.audio.duckMusic(false);
    this.setSpeaking(false);
  }

  /** Hear when talking starts/stops (the chef moves his mouth while it talks). */
  onSpeaking(fn: (speaking: boolean) => void): () => void {
    this.speakingListeners.add(fn);
    return () => this.speakingListeners.delete(fn);
  }

  private setSpeaking(on: boolean): void {
    if (this.speaking === on) return;
    this.speaking = on;
    for (const fn of this.speakingListeners) fn(on);
  }

  /** Are there voice clips that say this name (made with `npm run make-voice -- --name X`)? */
  hasNameClips(name: string): boolean {
    const suffix = `@${nameSlug(name)}`;
    return Object.keys(this.files).some((k) => k.endsWith(suffix));
  }

  /** The clip for a line: the version with the child's name if there is one. */
  private fileFor(id: string, i: number): string | undefined {
    const vid = variantId(id, i);
    const name = this.settings.get().childName.trim();
    if (name && (this.lines[id]?.[i] ?? '').includes('{name}')) {
      const named = this.files[`${vid}@${nameSlug(name)}`];
      if (named) return named;
    }
    return this.files[vid];
  }

  /**
   * Picks one way of saying a line at random (never the same one twice in a row).
   * Only ways that have a clip are picked, unless none do (then the device voice reads one).
   */
  private pick(id: string): number {
    const count = this.lines[id]?.length ?? 1;
    let choices = [...Array(count).keys()];
    const withClips = choices.filter((i) => this.fileFor(id, i));
    if (withClips.length) choices = withClips;
    if (choices.length > 1) choices = choices.filter((i) => i !== this.lastPick[id]);
    const i = choices[Math.floor(Math.random() * choices.length)] ?? 0;
    this.lastPick[id] = i;
    return i;
  }

  private async play(id: string, token: number): Promise<void> {
    this.audio.duckMusic(true);
    this.setSpeaking(true);
    try {
      const i = this.pick(id);
      const file = this.fileFor(id, i);
      if (file) await this.audio.playClip(file);
      else await this.speech.speak(this.textOf(id, i));
    } finally {
      if (token === this.token) {
        this.audio.duckMusic(false);
        this.setSpeaking(false);
      }
    }
  }
}

/** "Sam Lee" -> "sam-lee": how a name appears in clip file names (pizza.serve.yum@sam.mp3). */
export function nameSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '') // drop accents: "Zoë" -> "zoe"
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** "Great job, {name}!" -> "Great job, Sam!" or, with no name, "Great job!" */
export function fillName(text: string, name: string): string {
  if (name) return text.replaceAll('{name}', name);
  let out = text.replaceAll('{name}', '');
  out = out.replace(/\s*,\s*([!?.])/g, '$1'); // "job, !" -> "job!"
  out = out.replace(/\s+([!?.])/g, '$1'); // "farmer !" -> "farmer!"
  out = out.replace(/^\s*,\s*/, ''); // ", let's" -> "let's"
  out = out.replace(/\s{2,}/g, ' ').trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}
