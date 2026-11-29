import type { StorageService } from './StorageService';

const PREFIX = 'kidsKitchen:';

/**
 * Web version: browser localStorage. If storage is blocked (private mode, full
 * disk), it quietly falls back to memory so the game never crashes.
 */
export class WebStorage implements StorageService {
  private memory = new Map<string, string>();

  async get<T>(key: string): Promise<T | undefined> {
    let raw: string | null | undefined;
    try {
      raw = localStorage.getItem(PREFIX + key);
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
      localStorage.setItem(PREFIX + key, raw);
    } catch {
      /* memory fallback already holds it */
    }
  }

  async remove(key: string): Promise<void> {
    this.memory.delete(key);
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
  }
}
