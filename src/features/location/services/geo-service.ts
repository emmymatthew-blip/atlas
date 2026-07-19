/**
 * Atlas GeoService — single public entry point for geography.
 * Providers supply where; Atlas normalizes and owns what.
 *
 * Orchestrates internal modules + LocationRepository.
 * UI and API routes must call GeoService only — never providers or Prisma.
 */

import type { GeoProviderId } from "@/features/location/providers";
import {
  getActiveGeoProvider,
  getProviderFor,
} from "@/features/location/providers";
import type { ProviderPlaceDetails } from "@/features/location/providers";
import type { AtlasGeoSelection } from "@/features/location/types/geo";
import { findNearestAtlasLocation } from "@/features/location/repositories/location-repository";
import { autocompleteGeo } from "./internal/autocomplete";
import { resolveGeo, prefetchDetails } from "./internal/resolve";
import { reverseGeocodeGeo } from "./internal/reverse";
import { nearbyGeo } from "./internal/nearby";
import { searchThisArea, useThisArea } from "./internal/map-mode";
import { normalizeAndPersist } from "./internal/location-normalizer";

export const GeoService = {
  getProvider() {
    return getActiveGeoProvider();
  },

  /** Capability-aware provider selection (autocomplete, nearby, …). */
  getProviderFor,

  autocomplete: autocompleteGeo,
  resolve: resolveGeo,
  reverseGeocode: reverseGeocodeGeo,
  nearby: nearbyGeo,
  prefetchDetails,
  searchThisArea,
  useThisArea,

  normalizeAndPersist(
    details: ProviderPlaceDetails,
  ): Promise<AtlasGeoSelection | null> {
    return normalizeAndPersist(details);
  },

  findNearestAtlasLocation(
    lat: number,
    lng: number,
    maxKm: number,
  ) {
    return findNearestAtlasLocation(lat, lng, maxKm);
  },
};

/** @deprecated Prefer GeoService.autocomplete */
export async function autocompleteLocations(input: {
  query: string;
  sessionToken?: string;
}) {
  const result = await GeoService.autocomplete(input);
  return {
    suggestions: result.suggestions,
    source:
      result.source === "provider"
        ? ("google" as const)
        : result.source === "cache"
          ? ("cache" as const)
          : ("atlas" as const),
  };
}

/** @deprecated Prefer GeoService.resolve */
export async function resolveLocationSelection(input: {
  googlePlaceId?: string | null;
  providerPlaceId?: string | null;
  provider?: GeoProviderId | null;
  locationId?: string | null;
  placeId?: string | null;
  sessionToken?: string;
}) {
  return GeoService.resolve(input);
}
