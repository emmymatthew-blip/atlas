"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ScoredSearchResult } from "@/features/search/types/search";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import { trackSearchAnalytics } from "@/features/search/utils/analytics";
import { cacheRecentSearch } from "@/lib/offline/cache";

export type SearchFiltersState = {
  q: string;
  categoryId?: string;
  location?: string;
  type?: string;
  nearMe?: boolean;
  lat?: number | null;
  lng?: number | null;
  employmentType?: string;
  propertyType?: string;
  bedrooms?: number;
  minPrice?: number;
  maxPrice?: number;
};

type SearchBusinessHit = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  verified: boolean;
  logoUrl: string | null;
  category: { name: string; slug: string } | null;
  location: { city: string; country: string } | null;
};

type SearchResponseData = {
  discoveries: ScoredSearchResult[];
  businesses: SearchBusinessHit[];
  nextCursor: string | null;
  hasMore: boolean;
  query: string;
  suggestions: {
    categories: Array<{ id: string; name: string; slug: string }>;
    nearby: DiscoveryWithRelations[];
    popular: DiscoveryWithRelations[];
  };
  recentSearches: Array<{ id: string; query: string; createdAt: string }>;
  popularSearches: string[];
};

type SearchState = {
  results: ScoredSearchResult[];
  businesses: SearchBusinessHit[];
  nextCursor: string | null;
  hasMore: boolean;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  suggestions: SearchResponseData["suggestions"] | null;
  recentSearches: SearchResponseData["recentSearches"];
  popularSearches: string[];
  hasSearched: boolean;
};

const emptySuggestions = {
  categories: [] as Array<{ id: string; name: string; slug: string }>,
  nearby: [] as DiscoveryWithRelations[],
  popular: [] as DiscoveryWithRelations[],
};

export function useSearch(initial?: Partial<SearchFiltersState>) {
  const [filters, setFilters] = useState<SearchFiltersState>({
    q: initial?.q ?? "",
    categoryId: initial?.categoryId,
    location: initial?.location,
    type: initial?.type,
    nearMe: initial?.nearMe,
    lat: initial?.lat,
    lng: initial?.lng,
    employmentType: initial?.employmentType,
    propertyType: initial?.propertyType,
    bedrooms: initial?.bedrooms,
    minPrice: initial?.minPrice,
    maxPrice: initial?.maxPrice,
  });

  const [state, setState] = useState<SearchState>({
    results: [],
    businesses: [],
    nextCursor: null,
    hasMore: false,
    loading: false,
    loadingMore: false,
    error: null,
    suggestions: null,
    recentSearches: [],
    popularSearches: [],
    hasSearched: false,
  });

  const seenIds = useRef(new Set<string>());
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchSearch = useCallback(
    async (nextFilters: SearchFiltersState, cursor?: string | null, append = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState((prev) => ({
        ...prev,
        loading: !append,
        loadingMore: append,
        error: null,
        hasSearched: true,
      }));

      const hasIntent =
        Boolean(nextFilters.q.trim()) ||
        Boolean(nextFilters.categoryId) ||
        Boolean(nextFilters.location) ||
        Boolean(nextFilters.type) ||
        Boolean(nextFilters.nearMe);

      if (!append) {
        trackSearchAnalytics({
          event: "search_started",
          query: nextFilters.q,
        });
      }

      try {
        const params = new URLSearchParams();
        params.set("limit", "12");
        if (nextFilters.q.trim()) params.set("q", nextFilters.q.trim());
        if (nextFilters.categoryId) params.set("category", nextFilters.categoryId);
        if (nextFilters.location) params.set("location", nextFilters.location);
        if (nextFilters.type) params.set("type", nextFilters.type);
        if (nextFilters.employmentType) {
          params.set("employmentType", nextFilters.employmentType);
        }
        if (nextFilters.propertyType) {
          params.set("propertyType", nextFilters.propertyType);
        }
        if (nextFilters.bedrooms != null) {
          params.set("bedrooms", String(nextFilters.bedrooms));
        }
        if (nextFilters.minPrice != null) {
          params.set("minPrice", String(nextFilters.minPrice));
        }
        if (nextFilters.maxPrice != null) {
          params.set("maxPrice", String(nextFilters.maxPrice));
        }
        if (cursor) params.set("cursor", cursor);
        if (nextFilters.nearMe) {
          params.set("nearMe", "1");
          if (nextFilters.lat != null) params.set("lat", String(nextFilters.lat));
          if (nextFilters.lng != null) params.set("lng", String(nextFilters.lng));
        }

        const response = await fetch(`/api/v1/search?${params.toString()}`, {
          signal: controller.signal,
        });
        const payload = await response.json();

        if (!response.ok || !payload.success) {
          throw new Error(payload?.error?.message ?? "Search failed");
        }

        const data = payload.data as SearchResponseData;
        const discoveries = data.discoveries ?? [];
        const unique = discoveries.filter((item) => {
          if (seenIds.current.has(item.id)) return false;
          seenIds.current.add(item.id);
          return true;
        });

        if (!append) {
          if (nextFilters.q.trim()) {
            cacheRecentSearch(nextFilters.q.trim());
          }
          if (unique.length === 0 && hasIntent) {
            trackSearchAnalytics({
              event: "search_no_results",
              query: nextFilters.q,
              resultCount: 0,
            });
          } else {
            trackSearchAnalytics({
              event: "search_completed",
              query: nextFilters.q,
              resultCount: unique.length,
            });
          }
        }

        setState((prev) => ({
          results: append ? [...prev.results, ...unique] : unique,
          businesses: append
            ? prev.businesses
            : ((data.businesses ?? []) as SearchBusinessHit[]),
          nextCursor: data.nextCursor,
          hasMore: Boolean(data.hasMore),
          loading: false,
          loadingMore: false,
          error: null,
          suggestions: data.suggestions ?? emptySuggestions,
          recentSearches: data.recentSearches ?? [],
          popularSearches: data.popularSearches ?? [],
          hasSearched: true,
        }));
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState((prev) => ({
          ...prev,
          loading: false,
          loadingMore: false,
          error: error instanceof Error ? error.message : "Search failed",
        }));
      }
    },
    [],
  );

  const loadBootstrap = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/search?limit=1");
      const payload = await response.json();
      if (!response.ok || !payload.success) return;
      setState((prev) => ({
        ...prev,
        suggestions: payload.data.suggestions ?? emptySuggestions,
        recentSearches: payload.data.recentSearches ?? [],
        popularSearches: payload.data.popularSearches ?? [],
      }));
    } catch {
      // bootstrap is best-effort
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  const runSearch = useCallback(
    (next?: Partial<SearchFiltersState>) => {
      const merged = { ...filters, ...next };
      setFilters(merged);
      seenIds.current = new Set();
      void fetchSearch(merged, null, false);
    },
    [fetchSearch, filters],
  );

  const setQuery = useCallback((q: string) => {
    setFilters((prev) => ({ ...prev, q }));
  }, []);

  const debouncedSearch = useCallback(
    (q: string) => {
      setFilters((prev) => ({ ...prev, q }));
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        setFilters((prev) => {
          const next = { ...prev, q };
          seenIds.current = new Set();
          if (q.trim().length === 0 && !next.categoryId && !next.type && !next.location && !next.nearMe) {
            setState((state) => ({
              ...state,
              results: [],
              businesses: [],
              hasSearched: false,
              loading: false,
              loadingMore: false,
              error: null,
            }));
            return next;
          }
          void fetchSearch(next, null, false);
          return next;
        });
      }, 350);
    },
    [fetchSearch],
  );

  const loadMore = useCallback(() => {
    if (!state.hasMore || state.loadingMore || state.loading || !state.nextCursor) {
      return;
    }
    void fetchSearch(filters, state.nextCursor, true);
  }, [fetchSearch, filters, state.hasMore, state.loadingMore, state.loading, state.nextCursor]);

  const updateFilters = useCallback(
    (patch: Partial<SearchFiltersState>) => {
      const merged = { ...filters, ...patch };
      setFilters(merged);
      seenIds.current = new Set();
      void fetchSearch(merged, null, false);
    },
    [fetchSearch, filters],
  );

  return {
    filters,
    ...state,
    setQuery,
    debouncedSearch,
    runSearch,
    updateFilters,
    loadMore,
  };
}
