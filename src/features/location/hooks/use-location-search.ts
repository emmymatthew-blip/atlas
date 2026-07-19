"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AtlasGeoSelection,
  LocationSuggestion,
} from "@/features/location/types/geo";
import { trackGeoEvent } from "@/features/location/lib/geo-analytics";

function newSessionToken() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export function useLocationSearch(input: {
  coords: { lat: number; lng: number } | null;
  cityLabel: string | null;
  enabled?: boolean;
}) {
  const abortRef = useRef<AbortController | null>(null);
  const sessionTokenRef = useRef(newSessionToken());
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [visibleCount, setVisibleCount] = useState(12);

  const resetSession = useCallback(() => {
    sessionTokenRef.current = newSessionToken();
  }, []);

  const loadSuggestions = useCallback(
    async (q: string) => {
      if (q.trim().length < 2) {
        setSuggestions([]);
        setSource(null);
        return;
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setError(null);
      trackGeoEvent("geo_manual_search", { query_length: q.trim().length });
      try {
        const params = new URLSearchParams({
          q: q.trim(),
          sessionToken: sessionTokenRef.current,
        });
        if (input.coords) {
          params.set("lat", String(input.coords.lat));
          params.set("lng", String(input.coords.lng));
        }
        if (input.cityLabel) params.set("city", input.cityLabel);
        const response = await fetch(
          `/api/v1/locations/autocomplete?${params}`,
          { signal: controller.signal },
        );
        const payload = await response.json();
        if (controller.signal.aborted) return;
        if (response.ok && payload.success) {
          const rows = payload.data.suggestions ?? [];
          setSuggestions(rows);
          setSource(payload.data.source ?? null);
          setVisibleCount(12);
          setActiveIndex(-1);
          if (rows.length === 0) {
            trackGeoEvent("geo_empty_results", {
              query_length: q.trim().length,
            });
          }
          if (
            payload.data.source === "atlas" ||
            payload.data.source === "offline"
          ) {
            trackGeoEvent("geo_offline_mode", {
              source: payload.data.source,
            });
          }
        } else {
          setSuggestions([]);
          setError(payload?.error?.message ?? "Search failed");
        }
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return;
        setSuggestions([]);
        setError("Location search unavailable — using offline sources.");
        setSource("offline");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [input.coords, input.cityLabel],
  );

  useEffect(() => {
    if (input.enabled === false) return;
    const handle = window.setTimeout(() => {
      void loadSuggestions(query);
    }, query ? 280 : 0);
    return () => window.clearTimeout(handle);
  }, [query, loadSuggestions, input.enabled]);

  const resolveSuggestion = useCallback(
    async (
      suggestion: LocationSuggestion,
      via: "autocomplete" | "nearby" | "recent" | "saved" = "autocomplete",
      onResolved: (selection: AtlasGeoSelection) => void,
    ) => {
      setResolving(true);
      setError(null);
      if (via === "autocomplete") {
        trackGeoEvent("geo_autocomplete_clicked", {
          location_id: suggestion.locationId,
        });
      } else if (via === "recent") {
        trackGeoEvent("geo_recent_selected", {
          location_id: suggestion.locationId,
        });
      } else if (via === "saved") {
        trackGeoEvent("geo_saved_selected", {
          location_id: suggestion.locationId,
        });
      } else if (via === "nearby") {
        trackGeoEvent("geo_nearby_search", { source: "chip_result" });
      }

      try {
        if (suggestion.locationId && !suggestion.providerPlaceId) {
          onResolved({
            locationId: suggestion.locationId,
            placeId: suggestion.placeId,
            label: suggestion.label,
            formattedAddress: suggestion.secondaryLabel,
            latitude: suggestion.latitude ?? null,
            longitude: suggestion.longitude ?? null,
            source: "atlas",
            isPlace: Boolean(suggestion.placeId),
          });
          return;
        }

        const response = await fetch("/api/v1/locations/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            providerPlaceId: suggestion.providerPlaceId,
            provider:
              suggestion.provider === "atlas" ? null : suggestion.provider,
            googlePlaceId:
              suggestion.provider === "google"
                ? suggestion.providerPlaceId
                : null,
            locationId: suggestion.locationId,
            placeId: suggestion.placeId,
            sessionToken: sessionTokenRef.current,
          }),
        });
        const payload = await response.json();
        if (!response.ok || !payload.success) {
          setError(payload?.error?.message ?? "Could not resolve location");
          return;
        }
        onResolved(payload.data.selection as AtlasGeoSelection);
      } catch {
        setError("Could not resolve location");
      } finally {
        setResolving(false);
      }
    },
    [],
  );

  const prefetchSuggestion = useCallback((suggestion: LocationSuggestion) => {
    if (!suggestion.providerPlaceId || suggestion.provider === "atlas") return;
    void fetch("/api/v1/locations/prefetch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        providerPlaceId: suggestion.providerPlaceId,
        provider: suggestion.provider,
        sessionToken: sessionTokenRef.current,
      }),
    }).catch(() => undefined);
  }, []);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
    setActiveIndex(-1);
    setQuery("");
  }, []);

  return {
    query,
    setQuery,
    suggestions,
    loading,
    resolving,
    source,
    error,
    setError,
    activeIndex,
    setActiveIndex,
    visibleCount,
    setVisibleCount,
    sessionTokenRef,
    resetSession,
    resolveSuggestion,
    prefetchSuggestion,
    clearSuggestions,
  };
}
