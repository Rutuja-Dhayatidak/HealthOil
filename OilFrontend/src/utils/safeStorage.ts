import { NativeModules } from 'react-native';

const memoryStore = new Map<string, string>();
const trackedKeys = new Set<string>();

const hasNativeAsyncStorage = Boolean(
  NativeModules?.RNCAsyncStorage ||
  NativeModules?.AsyncSQLiteDBStorage ||
  NativeModules?.AsyncLocalStorage
);

let nativeAsyncStorage: {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  multiRemove?: (keys: string[]) => Promise<void>;
  clear?: () => Promise<void>;
} | null = null;

if (hasNativeAsyncStorage) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('@react-native-async-storage/async-storage');
    nativeAsyncStorage = mod?.default || mod;
  } catch {
    nativeAsyncStorage = null;
  }
}

let secureStore: {
  getItemAsync: (key: string) => Promise<string | null>;
  setItemAsync: (key: string, value: string) => Promise<void>;
  deleteItemAsync: (key: string) => Promise<void>;
} | null = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require('expo-secure-store');
  if (mod && typeof mod.getItemAsync === 'function' && typeof mod.setItemAsync === 'function') {
    secureStore = mod;
  }
} catch {
  secureStore = null;
}

const sanitizeKey = (key: string) => key.replace(/[^a-zA-Z0-9._-]/g, '_');

let nativeBroken = !hasNativeAsyncStorage;
let secureStoreBroken = false;

const safeStorage = {
  async getItem(key: string): Promise<string | null> {
    if (nativeAsyncStorage && !nativeBroken) {
      try {
        return await nativeAsyncStorage.getItem(key);
      } catch {
        nativeBroken = true;
      }
    }
    if (secureStore && !secureStoreBroken) {
      try {
        const val = await secureStore.getItemAsync(sanitizeKey(key));
        if (val !== null) memoryStore.set(key, val);
        return val;
      } catch {
        secureStoreBroken = true;
      }
    }
    return memoryStore.has(key) ? memoryStore.get(key)! : null;
  },

  async setItem(key: string, value: string): Promise<void> {
    const strVal = String(value);
    memoryStore.set(key, strVal);
    trackedKeys.add(key);
    if (nativeAsyncStorage && !nativeBroken) {
      try {
        await nativeAsyncStorage.setItem(key, strVal);
        return;
      } catch {
        nativeBroken = true;
      }
    }
    if (secureStore && !secureStoreBroken) {
      try {
        await secureStore.setItemAsync(sanitizeKey(key), strVal);
      } catch {
        secureStoreBroken = true;
      }
    }
  },

  async removeItem(key: string): Promise<void> {
    memoryStore.delete(key);
    trackedKeys.delete(key);
    if (nativeAsyncStorage && !nativeBroken) {
      try {
        await nativeAsyncStorage.removeItem(key);
        return;
      } catch {
        nativeBroken = true;
      }
    }
    if (secureStore && !secureStoreBroken) {
      try {
        await secureStore.deleteItemAsync(sanitizeKey(key));
      } catch {
        secureStoreBroken = true;
      }
    }
  },

  async multiRemove(keys: string[]): Promise<void> {
    keys.forEach((k) => {
      memoryStore.delete(k);
      trackedKeys.delete(k);
    });
    if (nativeAsyncStorage && !nativeBroken && typeof nativeAsyncStorage.multiRemove === 'function') {
      try {
        await nativeAsyncStorage.multiRemove(keys);
        return;
      } catch {
        nativeBroken = true;
      }
    }
    if (secureStore && !secureStoreBroken) {
      try {
        await Promise.all(keys.map((k) => secureStore!.deleteItemAsync(sanitizeKey(k))));
      } catch {
        secureStoreBroken = true;
      }
    }
  },

  async clear(): Promise<void> {
    const keysToClear = Array.from(trackedKeys);
    memoryStore.clear();
    trackedKeys.clear();
    if (nativeAsyncStorage && !nativeBroken && typeof nativeAsyncStorage.clear === 'function') {
      try {
        await nativeAsyncStorage.clear();
        return;
      } catch {
        nativeBroken = true;
      }
    }
    if (secureStore && !secureStoreBroken && keysToClear.length > 0) {
      try {
        await Promise.all(keysToClear.map((k) => secureStore!.deleteItemAsync(sanitizeKey(k))));
      } catch {
        secureStoreBroken = true;
      }
    }
  }
};

export default safeStorage;
