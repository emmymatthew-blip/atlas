"use client";

import { useCallback, useEffect, useState } from "react";
import type { LocationSuggestion } from "@/features/location/types/geo";
import { trackGeoEvent } from "@/features/location/lib/geo-analytics";

export type NearbyCategory = { id: string; label: string; query: string };

export function useNearbyLocations(input: {
  coords: { lat: number; lng: number } | null;
  query: string;
  nearbyQuery: string | null;
}) {
  const [nearby, setNearby] = useState<LocationSuggestion[]>([]);
  const [nearbyCategories, setNearbyCategories] = useState<NearbyCategory[]>(
    [],
  );
  const [nearbyLoading, setNearbyLoading] = useState(false);

  const loadNearby = useCallback(
    async (origin: { lat: number; lng: number }, q?: string | null) => {
      setNearbyLoading(true);
      try {
        const params = new URLSearchParams({
          lat: String(origin.lat),
          lng: String(origin.lng),
        });
        if (q) params.set("q", q);
        const response = await fetch(`/api/v1/locations/nearby?${params}`);
        const payload = await response.json();
        if (response.ok && payload.success) {
          setNearby(payload.data.suggestions ?? []);
          setNearbyCategories(payload.data.categories ?? []);
          trackGeoEvent("geo_nearby_search", {
            result_count: payload.data.suggestions?.length ?? 0,
            source: payload.data.source ?? null,
          });
        }
      } catch {
        // keep prior nearby
      } finally {
        setNearbyLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!input.coords || input.query.trim().length >= 2) return;
    void loadNearby(input.coords, input.nearbyQuery);
  }, [input.coords, input.nearbyQuery, input.query, loadNearby]);

  return {
    nearby,
    nearbyCategories,
    nearbyLoading,
    loadNearby,
  };
}
