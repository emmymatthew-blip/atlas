/**
 * Typed localStorage helpers for offline foundations.
 * Not a full offline database — small JSON blobs only.
 */

function getStorage(): Storage | null {
  try {
    if (typeof globalThis === "undefined") return null;
    const storage = (globalThis as typeof globalThis & { localStorage?: Storage })
      .localStorage;
    return storage ?? null;
  } catch {
    return null;
  }
}

export function readJson<T>(key: string): T | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // QuotaExceeded — ignore; online path continues
  }
}

export function removeKey(key: string) {
  const storage = getStorage();
  if (!storage) return;
  storage.removeItem(key);
}
