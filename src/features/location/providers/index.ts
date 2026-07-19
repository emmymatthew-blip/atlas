import type { GeoProvider, GeoProviderId } from "./types";
import { googleMapsProvider } from "./google-maps-provider";
import { mapboxProvider } from "./mapbox-provider";
import { openStreetMapProvider } from "./openstreetmap-provider";
import { hereProvider } from "./here-provider";

const registry: Record<GeoProviderId, GeoProvider | null> = {
  google: googleMapsProvider,
  mapbox: mapboxProvider,
  openstreetmap: openStreetMapProvider,
  here: hereProvider,
  atlas: null,
};

/**
 * Resolve the active geo provider from GEO_PROVIDER (default: google).
 * Falls through to the first configured provider if the preferred one is unset.
 */
export function getActiveGeoProvider(): GeoProvider | null {
  const preferred = (
    process.env.GEO_PROVIDER?.trim().toLowerCase() || "google"
  ) as GeoProviderId;

  const preferredProvider = registry[preferred];
  if (preferredProvider?.isConfigured()) return preferredProvider;

  const fallbackOrder: GeoProviderId[] = [
    "google",
    "mapbox",
    "openstreetmap",
    "here",
  ];
  for (const id of fallbackOrder) {
    const provider = registry[id];
    if (provider?.isConfigured()) return provider;
  }

  return null;
}

export function getGeoProvider(id: GeoProviderId): GeoProvider | null {
  return registry[id] ?? null;
}

export type {
  GeoProvider,
  GeoProviderId,
  GeoProviderCapabilities,
  ProviderPrediction,
  ProviderPlaceDetails,
  GeoKind,
  GeoViewport,
  GeoPolygon,
} from "./types";

export { googleMapsProvider } from "./google-maps-provider";
export { mapboxProvider } from "./mapbox-provider";
export { openStreetMapProvider } from "./openstreetmap-provider";
export { hereProvider } from "./here-provider";
