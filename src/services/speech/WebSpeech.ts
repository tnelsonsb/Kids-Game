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

  constructor() {
    if (!this.available) return;
    this.pickVoice();
    speechSynthesis.addEventListener?.('voiceschanged', () => this.pickVoice());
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

  private pickVoice(): void {
    const voices = speechSynthesis.getVoices();
    if (!voices.length) return;
    const english = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
    for (const name of PREFERRED_VOICES) {
      const v = english.find((x) => x.name.includes(name));
      if (v) {
        this.voice = v;
        return;
      }
    }
    this.voice = english.find((v) => v.lang === 'en-US') ?? english[0] ?? null;
  }
}
