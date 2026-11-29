import type { SpeechService } from './SpeechService';

/** Voices that sound warm and friendly on Apple devices, best first. */
const PREFERRED_VOICES = ['Samantha', 'Karen', 'Moira', 'Tessa', 'Google US English'];

/**
 * Uses the iPad's built-in voices (speechSynthesis). They're on the device,
 * so this works in airplane mode.
 */
export class WebSpeech implements SpeechService {
  readonly available = typeof window !== 'undefined' && 'speechSynthesis' in window;
  private voice: SpeechSynthesisVoice | null = null;
  private unlocked = false;
  private finishCurrent: (() => void) | null = null;
  /** How many voices the iPad listed last time we chose (to notice late arrivals). */
  private seenVoiceCount = 0;
  private preferredName = '';

  constructor() {
    if (!this.available) return;
    this.pickVoice();
    speechSynthesis.addEventListener?.('voiceschanged', () => this.pickVoice());
  }

  setPreferredVoice(name: string): void {
    this.preferredName = name.trim();
    if (this.available) this.pickVoice();
  }

  /** For the ?debug box: which voice is in use, and how many English ones exist. */
  describe(): string {
    if (!this.available) return 'none (no speech)';
    this.refreshIfChanged();
    const english = speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('en'));
    if (!this.voice) return `default (${english.length} English found)`;
    return `${this.voice.name} [${quality(this.voice)}] of ${english.length} English`;
  }

  unlock(): void {
    if (!this.available || this.unlocked) return;
    this.unlocked = true;
    // iOS only lets speech start after a tap. Speaking a silent, empty
    // phrase during the first tap "unlocks" it for later.
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
  }

  speak(text: string): Promise<void> {
    if (!this.available) return Promise.resolve();
    this.cancel();
    // iPadOS often lists its voices late (or after a new voice is downloaded),
    // and doesn't always announce it, so check again before every line.
    this.refreshIfChanged();
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      if (this.voice) u.voice = this.voice;
      u.lang = this.voice?.lang ?? 'en-US';
      u.rate = 0.9; // a little slower for little ears
      u.pitch = 1.15; // a little brighter and friendlier
      u.volume = 1;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(safety);
        this.finishCurrent = null;
        resolve();
      };
      // Safety net: iOS sometimes forgets to fire 'end'.
      const safety = setTimeout(finish, 1500 + text.length * 120);
      u.onend = finish;
      u.onerror = finish;
      this.finishCurrent = finish;
      speechSynthesis.speak(u);
    });
  }

  cancel(): void {
    if (!this.available) return;
    const finish = this.finishCurrent;
    this.finishCurrent = null;
    speechSynthesis.cancel();
    finish?.();
  }

  private refreshIfChanged(): void {
    const count = speechSynthesis.getVoices().length;
    if (count !== this.seenVoiceCount) this.pickVoice();
  }

  private pickVoice(): void {
    const voices = speechSynthesis.getVoices();
    this.seenVoiceCount = voices.length;
    if (!voices.length) return;
    const english = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
    // Score each voice: downloaded high-quality voices first, then friendly
    // US/UK voices; novelty voices (Bells, Bubbles...) never.
    // On iPad the quality usually appears only in the hidden ID ("voiceURI"),
    // e.g. com.apple.voice.enhanced.en-US.Samantha, while the name is just "Samantha".
    const novelty = /bad news|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|ralph|eloquence|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
    const score = (v: SpeechSynthesisVoice) => {
      if (novelty.test(v.name)) return -100;
      let s = 0;
      const q = quality(v);
      if (q === 'premium') s += 40;
      if (q === 'enhanced') s += 30;
      // The parent's chosen voice wins over everything (in its best quality).
      if (this.preferredName && baseName(v) === this.preferredName.toLowerCase()) s += 1000;
      if (v.default) s += 10;
      const pref = PREFERRED_VOICES.findIndex((p) => v.name.includes(p));
      if (pref >= 0) s += 8 - pref;
      if (v.lang === 'en-US') s += 5;
      if (v.localService) s += 3; // on-device = works offline
      return s;
    };
    this.voice = [...english].sort((a, b) => score(b) - score(a))[0] ?? null;
  }
}

/** "Tom (Enhanced)" or "Tom" -> "tom". */
function baseName(v: SpeechSynthesisVoice): string {
  return v.name.replace(/\(.*\)/, '').trim().toLowerCase();
}

/** "premium" / "enhanced" / "standard", from the voice's name or hidden ID. */
function quality(v: SpeechSynthesisVoice): 'premium' | 'enhanced' | 'standard' {
  const id = `${v.name} ${v.voiceURI}`.toLowerCase();
  if (id.includes('premium')) return 'premium';
  if (id.includes('enhanced')) return 'enhanced';
  return 'standard';
}
