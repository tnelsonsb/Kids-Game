import { Preferences } from '@capacitor/preferences';
import type { StorageService } from './StorageService';

/**
 * App Store version: saves into the iPad app's own storage (Capacitor Preferences).
 * Unlike a web page's storage, iPadOS never clears this to save space, so stickers and
 * settings are safe. If anything goes wrong it quietly keeps the value in memory, so the
 * game never crashes over a save.
 */
export class NativeStorage implements StorageService {
  private memory = new Map<string, string>();

  async get<T>(key: string): Promise<T | undefined> {
    let raw: string | null | undefined;
    try {
      raw = (await Preferences.get({ key })).value;
    } catch {
      raw = this.memory.get(key);
    }
    if (raw == null) return undefined;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return undefined;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    const raw = JSON.stringify(value);
    this.memory.set(key, raw);
    try {
      await Preferences.set({ key, value: raw });
    } catch {
      /* memory already holds it */
    }
  }

  async remove(key: string): Promise<void> {
    this.memory.delete(key);
    try {
      await Preferences.remove({ key });
    } catch {
      /* ignore */
    }
  }
}
