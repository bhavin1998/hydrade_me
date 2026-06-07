import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Thin typed wrapper over AsyncStorage. All app persistence flows through here so
 * the backing store can be swapped (e.g. MMKV) without touching call sites.
 */
export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Swallow — offline-first app must not crash on a failed write.
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};

export const StorageKeys = {
  appState: '@hydrade/app-state',
  syncQueue: '@hydrade/sync-queue',
  themePreference: '@hydrade/theme-preference',
} as const;
