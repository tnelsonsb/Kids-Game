import type { StorageService } from '../storage/StorageService';

/** How hard the puzzles are: always easy, by themselves (they follow the child), or always tricky. */
export type PuzzleSetting = 'easy' | 'auto' | 'tricky';

/** Everything a parent can change behind the parental gate. */
export interface Settings {
  /** 0..1 */
  musicVolume: number;
  /** 0..1 */
  sfxVolume: number;
  voiceEnabled: boolean;
  /** Minutes of play before a gentle "time for a break". 0 = no limit. */
  playTimeLimitMinutes: number;
  puzzles: PuzzleSetting;
  /** Used in voice lines like "Great job, {name}!". Empty = lines skip the name. */
  childName: string;
  /**
   * True once the name is the family's own choice or "Theo" from the start. Saves from before the
   * game started out with a name don't have it: those get "Theo" once (see load()). After that an
   * emptied name stays empty.
   */
  nameSettled: boolean;
  /**
   * Which iPad voice reads the lines, by name (e.g. "Tom"). Empty = pick the best
   * one automatically. Download better voices on the iPad in Settings → Accessibility
   * → Spoken Content → Voices; the game uses the highest-quality version installed.
   */
  voiceName: string;
}

export const DEFAULT_SETTINGS: Settings = {
  musicVolume: 0.5,
  sfxVolume: 0.9,
  voiceEnabled: true,
  playTimeLimitMinutes: 0,
  puzzles: 'auto',
  childName: 'Theo', // it's Theo's Game; other families can change or empty it in the parent settings
  nameSettled: true,
  voiceName: 'Tom', // our family's pick; changeable in the parent settings (Milestone 4)
};

type Listener = (settings: Settings) => void;

const KEY = 'settings';

/**
 * Holds the current settings in memory and saves them via StorageService.
 * Other parts of the game can subscribe to hear about changes (for example,
 * audio updates its volume immediately).
 */
export class SettingsService {
  private current: Settings = { ...DEFAULT_SETTINGS };
  private listeners = new Set<Listener>();

  constructor(private storage: StorageService) {}

  async load(): Promise<Settings> {
    const saved = await this.storage.get<Partial<Settings>>(KEY);
    this.current = { ...DEFAULT_SETTINGS, ...(saved ?? {}) };
    if (!saved?.nameSettled && !this.current.childName.trim()) this.current.childName = DEFAULT_SETTINGS.childName;
    this.emit();
    return this.current;
  }

  get(): Readonly<Settings> {
    return this.current;
  }

  async update(changes: Partial<Settings>): Promise<void> {
    this.current = { ...this.current, ...changes };
    this.emit();
    await this.storage.set(KEY, this.current);
  }

  async reset(): Promise<void> {
    this.current = { ...DEFAULT_SETTINGS };
    this.emit();
    await this.storage.remove(KEY);
  }

  onChange(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const l of this.listeners) l(this.current);
  }
}
