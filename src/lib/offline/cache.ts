import { readJson, writeJson } from "@/lib/offline/storage";

export const OFFLINE_KEYS = {
  feed: "atlas:offline:feed",
  recentSearches: "atlas:offline:recent_searches",
  savedCollections: "atlas:offline:saved_collections",
} as const;

const MAX_FEED_ITEMS = 24;
const MAX_SEARCHES = 12;

export type OfflineFeedCache = {
  items: unknown[];
  cachedAt: string;
};

export type OfflineSearchCache = {
  queries: string[];
  cachedAt: string;
};

export function cacheFeedDiscoveries(items: unknown[]) {
  writeJson(OFFLINE_KEYS.feed, {
    items: items.slice(0, MAX_FEED_ITEMS),
    cachedAt: new Date().toISOString(),
  } satisfies OfflineFeedCache);
}

export function readCachedFeed<T = unknown>(): {
  items: T[];
  cachedAt: string;
} | null {
  const cached = readJson<OfflineFeedCache>(OFFLINE_KEYS.feed);
  if (!cached) return null;
  return {
    items: cached.items as T[],
    cachedAt: cached.cachedAt,
  };
}

export function cacheRecentSearch(query: string) {
  const trimmed = query.trim();
  if (!trimmed) return;
  const existing = readJson<OfflineSearchCache>(OFFLINE_KEYS.recentSearches);
  const next = [
    trimmed,
    ...(existing?.queries ?? []).filter((item) => item !== trimmed),
  ].slice(0, MAX_SEARCHES);
  writeJson(OFFLINE_KEYS.recentSearches, {
    queries: next,
    cachedAt: new Date().toISOString(),
  } satisfies OfflineSearchCache);
}

export function readCachedRecentSearches(): string[] {
  return readJson<OfflineSearchCache>(OFFLINE_KEYS.recentSearches)?.queries ?? [];
}

export function cacheSavedCollectionsSnapshot(collections: unknown[]) {
  writeJson(OFFLINE_KEYS.savedCollections, {
    items: collections.slice(0, 20),
    cachedAt: new Date().toISOString(),
  });
}

export function isOnline() {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}
