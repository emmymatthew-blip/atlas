"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RankedDiscovery } from "@/features/feed/types/feed";
import { trackAnalytics } from "@/features/feed/utils/analytics";
import { trackClientEvent } from "@/features/analytics/services/client-analytics";
import {
  cacheFeedDiscoveries,
  isOnline,
  readCachedFeed,
} from "@/lib/offline/cache";
import { feedPageLimit, getConnectionHint } from "@/features/mobile";

type FeedState = {
  items: RankedDiscovery[];
  nextCursor: string | null;
  hasMore: boolean;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  fromCache: boolean;
  offline: boolean;
};

export function useFeed(options?: {
  categoryId?: string;
  locationId?: string;
}) {
  const [state, setState] = useState<FeedState>({
    items: [],
    nextCursor: null,
    hasMore: true,
    loading: true,
    loadingMore: false,
    error: null,
    fromCache: false,
    offline: false,
  });
  const seenIds = useRef(new Set<string>());
  const prefetching = useRef(false);
  const requestSeq = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const fetchPage = useCallback(
    async (cursor?: string | null, append = false) => {
      // Fresh loads cancel any in-flight request (Strict Mode / remount races).
      if (!append) {
        abortRef.current?.abort();
        abortRef.current = new AbortController();
        seenIds.current = new Set();
      }

      const seq = ++requestSeq.current;
      const signal = append ? undefined : abortRef.current?.signal;

      setState((prev) => ({
        ...prev,
        loading: !append,
        loadingMore: append,
        error: null,
        offline: !isOnline(),
      }));

      if (!isOnline()) {
        const cached = readCachedFeed<RankedDiscovery>();
        if (seq !== requestSeq.current) return;
        setState((prev) => ({
          ...prev,
          items: cached?.items?.length ? cached.items : prev.items,
          loading: false,
          loadingMore: false,
          fromCache: Boolean(cached?.items?.length),
          offline: true,
          error: cached?.items?.length
            ? null
            : "You're offline. Connect to load discoveries.",
          hasMore: false,
        }));
        return;
      }

      try {
        const params = new URLSearchParams();
        params.set("limit", String(feedPageLimit(getConnectionHint())));
        if (cursor) params.set("cursor", cursor);
        if (options?.categoryId) params.set("category", options.categoryId);
        if (options?.locationId) params.set("location", options.locationId);

        const response = await fetch(`/api/v1/feed?${params.toString()}`, {
          signal,
        });
        const payload = await response.json();

        if (seq !== requestSeq.current) return;

        if (!response.ok || !payload.success) {
          throw new Error(payload?.error?.message ?? "Unable to load discoveries");
        }

        const discoveries = (payload.data.discoveries ?? []) as RankedDiscovery[];

        if (!append) {
          seenIds.current = new Set(discoveries.map((item) => item.id));
        }

        const unique = append
          ? discoveries.filter((item) => {
              if (seenIds.current.has(item.id)) return false;
              seenIds.current.add(item.id);
              return true;
            })
          : discoveries;

        setState((prev) => {
          const items = append ? [...prev.items, ...unique] : unique;
          // Never overwrite a good cache with an empty accidental page.
          if (items.length > 0) {
            cacheFeedDiscoveries(items);
          }
          return {
            items,
            nextCursor: payload.data.nextCursor,
            hasMore: Boolean(payload.data.hasMore),
            loading: false,
            loadingMore: false,
            error: null,
            fromCache: false,
            offline: false,
          };
        });

        if (!append) {
          trackClientEvent({
            event: "feed_loaded",
            properties: {
              result_count: unique.length,
              source: getConnectionHint(),
            },
          });
        }
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }
        if (seq !== requestSeq.current) return;

        const cached = !append ? readCachedFeed<RankedDiscovery>() : null;
        setState((prev) => ({
          ...prev,
          items: cached?.items?.length ? cached.items : prev.items,
          loading: false,
          loadingMore: false,
          fromCache: Boolean(cached?.items?.length),
          error:
            cached?.items?.length
              ? null
              : error instanceof Error
                ? error.message
                : "Unable to load discoveries",
        }));
      }
    },
    [options?.categoryId, options?.locationId],
  );

  useEffect(() => {
    const cached = readCachedFeed<RankedDiscovery>();
    if (cached?.items?.length) {
      seenIds.current = new Set(cached.items.map((item) => item.id));
      setState((prev) => ({
        ...prev,
        items: cached.items,
        fromCache: true,
        loading: true,
      }));
    }
    void fetchPage(null, false);
    trackAnalytics({ event: "feed_opened" });

    return () => {
      abortRef.current?.abort();
    };
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (!state.hasMore || state.loadingMore || state.loading || !state.nextCursor) {
      return;
    }
    void fetchPage(state.nextCursor, true);
  }, [fetchPage, state.hasMore, state.loadingMore, state.loading, state.nextCursor]);

  /** Prefetch next page while the user is mid-feed (warm cache). */
  const prefetchNext = useCallback(() => {
    if (
      prefetching.current ||
      !state.hasMore ||
      !state.nextCursor ||
      state.loadingMore ||
      state.loading ||
      !isOnline()
    ) {
      return;
    }
    prefetching.current = true;
    void fetchPage(state.nextCursor, true).finally(() => {
      prefetching.current = false;
    });
  }, [
    fetchPage,
    state.hasMore,
    state.nextCursor,
    state.loadingMore,
    state.loading,
  ]);

  const retry = useCallback(() => {
    void fetchPage(null, false);
  }, [fetchPage]);

  return {
    ...state,
    loadMore,
    prefetchNext,
    retry,
  };
}
