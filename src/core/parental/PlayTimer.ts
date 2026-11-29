import type { SettingsService } from '../../services/settings/SettingsService';
import type { StorageService } from '../../services/storage/StorageService';

/**
 * Counts play time for the optional play-time limit, and remembers when a
 * "time for a break" is in progress, even if the app is closed and reopened
 * (so closing the app doesn't skip the break).
 *
 * - A "session" ends after 30 minutes away; the next play starts fresh.
 * - A break lasts until a parent ends it, or 1 hour passes.
 */
interface PlayTimeState {
  /** Play time in the current session (ms). */
  sessionMs: number;
  /** Play time today (ms), for the parent screen. */
  todayMs: number;
  /** "2026-11-29": which day todayMs counts. */
  day: string;
  /** When we last counted play (epoch ms). */
  lastActive: number;
  /** When the current break started (epoch ms), or 0. */
  breakSince: number;
}

const KEY = 'playtime';
const TICK_MS = 1000;
const NEW_SESSION_AFTER_MS = 30 * 60 * 1000;
const BREAK_LENGTH_MS = 60 * 60 * 1000;

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

export class PlayTimer {
  private state: PlayTimeState = { sessionMs: 0, todayMs: 0, day: today(), lastActive: 0, breakSince: 0 };
  private paused = false;
  private lastTick = performance.now();
  private sinceSave = 0;
  private onLimit?: () => void;

  constructor(
    private storage: StorageService,
    private settings: SettingsService,
  ) {}

  async load(): Promise<void> {
    const saved = await this.storage.get<PlayTimeState>(KEY);
    if (saved) this.state = { ...this.state, ...saved };
    const now = Date.now();
    if (this.state.day !== today()) {
      this.state.day = today();
      this.state.todayMs = 0;
    }
    if (now - this.state.lastActive > NEW_SESSION_AFTER_MS) this.state.sessionMs = 0;
    if (this.state.breakSince && now - this.state.breakSince > BREAK_LENGTH_MS) this.endBreak();
    setInterval(() => this.tick(), TICK_MS);
  }

  /** Called when the limit is reached (the app shows the break screen). */
  setOnLimit(fn: () => void): void {
    this.onLimit = fn;
  }

  /** Stop counting while the parent screen is open. */
  setPaused(paused: boolean): void {
    this.paused = paused;
    this.lastTick = performance.now();
  }

  get onBreak(): boolean {
    return this.state.breakSince > 0;
  }

  get todayMinutes(): number {
    return Math.floor(this.state.todayMs / 60000);
  }

  get sessionMinutes(): number {
    return Math.floor(this.state.sessionMs / 60000);
  }

  startBreak(): void {
    this.state.breakSince = Date.now();
    void this.save();
  }

  /** Parent ended the break (or it timed out): play time starts fresh. */
  endBreak(): void {
    this.state.breakSince = 0;
    this.state.sessionMs = 0;
    void this.save();
  }

  private tick(): void {
    const now = performance.now();
    const delta = Math.min(now - this.lastTick, 5000); // ignore long sleeps
    this.lastTick = now;
    if (this.paused || document.hidden || this.onBreak) return;

    if (this.state.day !== today()) {
      this.state.day = today();
      this.state.todayMs = 0;
    }
    if (Date.now() - this.state.lastActive > NEW_SESSION_AFTER_MS) this.state.sessionMs = 0;
    this.state.sessionMs += delta;
    this.state.todayMs += delta;
    this.state.lastActive = Date.now();

    this.sinceSave += delta;
    if (this.sinceSave > 15000) {
      this.sinceSave = 0;
      void this.save();
    }

    const limit = this.settings.get().playTimeLimitMinutes;
    if (limit > 0 && this.state.sessionMs >= limit * 60000) {
      this.startBreak();
      this.onLimit?.();
    }
  }

  private save(): Promise<void> {
    return this.storage.set(KEY, this.state);
  }
}
