import type { StorageService } from '../../services/storage/StorageService';

/** The child's progress. Kept tiny and simple. */
export interface Progress {
  /** Sticker ids earned, in the order they were earned. */
  stickers: string[];
  /** Free-form counters, e.g. "pizza.made": 3. */
  counters: Record<string, number>;
}

const KEY = 'progress';
const EMPTY: Progress = { stickers: [], counters: {} };

export class SaveData {
  private data: Progress = structuredClone(EMPTY);

  constructor(private storage: StorageService) {}

  async load(): Promise<void> {
    const saved = await this.storage.get<Progress>(KEY);
    this.data = { ...structuredClone(EMPTY), ...(saved ?? {}) };
  }

  get progress(): Readonly<Progress> {
    return this.data;
  }

  count(key: string): number {
    return this.data.counters[key] ?? 0;
  }

  async increment(key: string, by = 1): Promise<number> {
    const value = this.count(key) + by;
    this.data.counters[key] = value;
    await this.save();
    return value;
  }

  async setCount(key: string, value: number): Promise<void> {
    this.data.counters[key] = value;
    await this.save();
  }

  async addSticker(id: string): Promise<void> {
    this.data.stickers.push(id);
    await this.save();
  }

  /** "Reset progress" in the parent settings. */
  async reset(): Promise<void> {
    this.data = structuredClone(EMPTY);
    await this.storage.remove(KEY);
  }

  private save(): Promise<void> {
    return this.storage.set(KEY, this.data);
  }
}
