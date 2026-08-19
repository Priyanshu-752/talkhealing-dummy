const ROOT_KEY = 'root';
const ACCESS_KEY = 'access';

function getStorage() {
  if (typeof window === 'undefined') return null;
  return window.localStorage;
}

/** Async-shaped wrapper around browser localStorage for the existing stores. */
const storage = {
  async getItem<T = unknown>(key: string): Promise<T | null> {
    const value = getStorage()?.getItem(key);
    if (value == null) return null;
    try { return JSON.parse(value) as T; } catch { return value as T; }
  },
  async setItem<T>(key: string, value: T) {
    getStorage()?.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    return value;
  },
  async removeItem(key: string) { getStorage()?.removeItem(key); },
  async clear() {
    getStorage()?.removeItem(ROOT_KEY);
    getStorage()?.removeItem(ACCESS_KEY);
  },
};

export default storage;
