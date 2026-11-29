/**
 * Saves small pieces of data (settings, stickers, progress) on the device.
 *
 * It's async on purpose: Capacitor's native storage is async, so the rest of the
 * game is already written to wait for it, and switching later changes nothing else.
 */
export interface StorageService {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
}
