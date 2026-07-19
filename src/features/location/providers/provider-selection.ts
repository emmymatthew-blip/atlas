/**
 * Capability-based geo provider selection.
 * Preferred GEO_PROVIDER wins when configured + capable; else fallback order.
 */

import type {
  GeoProvider,
  GeoProviderCapabilities,
  GeoProviderId,
} from "./types";
import { googleMapsProvider } from "./google-maps-provider";
import { mapboxProvider } from "./mapbox-provider";
import { openStreetMapProvider } from "./openstreetmap-provider";
import { hereProvider } from "./here-provider";

export type GeoCapability = keyof GeoProviderCapabilities;

const registry: Record<GeoProviderId, GeoProvider | null> = {
  google: googleMapsProvider,
  mapbox: mapboxProvider,
  openstreetmap: openStreetMapProvider,
  here: hereProvider,
  atlas: null,
};

const FALLBACK_ORDER: GeoProviderId[] = [
  "google",
  "mapbox",
  "openstreetmap",
  "here",
];

function preferredId(): GeoProviderId {
  return (process.env.GEO_PROVIDER?.trim().toLowerCase() ||
    "google") as GeoProviderId;
}

function providerSupports(
  provider: GeoProvider,
  capability: GeoCapability,
): boolean {
  const caps = provider.capabilities();
  if (!caps[capability]) return false;
  if (capability === "nearby" && typeof provider.nearby !== "function") {
    return false;
  }
  if (
    capability === "forwardGeocode" &&
    typeof provider.forwardGeocode !== "function"
  ) {
    return false;
  }
  return true;
}

/**
 * Resolve the active geo provider from GEO_PROVIDER (default: google).
 * Falls through to the first configured provider if the preferred one is unset.
 */
export function getActiveGeoProvider(): GeoProvider | null {
  const preferred = preferredId();
  const preferredProvider = registry[preferred];
  if (preferredProvider?.isConfigured()) return preferredProvider;

  for (const id of FALLBACK_ORDER) {
    const provider = registry[id];
    if (provider?.isConfigured()) return provider;
  }

  return null;
}

/**
 * Select a configured provider that supports the requested capability.
 * Priority: preferred GEO_PROVIDER → fallback order.
 */
export function getProviderFor(capability: GeoCapability): GeoProvider | null {
  const preferred = preferredId();
  const preferredProvider = registry[preferred];
  if (
    preferredProvider?.isConfigured() &&
    providerSupports(preferredProvider, capability)
  ) {
    return preferredProvider;
  }

  for (const id of FALLBACK_ORDER) {
    const provider = registry[id];
    if (provider?.isConfigured() && providerSupports(provider, capability)) {
      return provider;
    }
  }

  return null;
}

export function getGeoProvider(id: GeoProviderId): GeoProvider | null {
  return registry[id] ?? null;
}

export { registry as geoProviderRegistry };
