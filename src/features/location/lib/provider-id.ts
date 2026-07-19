/**
 * Provider place-id field mapping for Location / Place models.
 */

import type { GeoProviderId } from "@/features/location/providers/types";

export type ProviderPlaceIdField =
  | "googlePlaceId"
  | "mapboxPlaceId"
  | "osmPlaceId"
  | "herePlaceId";

export function providerIdField(
  provider: GeoProviderId,
): ProviderPlaceIdField | null {
  switch (provider) {
    case "google":
      return "googlePlaceId";
    case "mapbox":
      return "mapboxPlaceId";
    case "openstreetmap":
      return "osmPlaceId";
    case "here":
      return "herePlaceId";
    default:
      return null;
  }
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}
