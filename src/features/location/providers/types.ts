/**
 * Provider-agnostic geo types.
 * Atlas talks only to GeoProvider — never to Google/Mapbox/etc. directly.
 */

export type GeoProviderId =
  | "google"
  | "mapbox"
  | "openstreetmap"
  | "here"
  | "atlas";

export type GeoViewport = {
  north: number;
  south: number;
  east: number;
  west: number;
};

/** Future: GeoJSON polygon for district/city boundaries. */
export type GeoPolygon = {
  type: "Polygon";
  coordinates: number[][][];
};

export type GeoKind = "administrative" | "poi" | "address" | "unknown";

export type ProviderPrediction = {
  /** External id from the active provider (never Atlas UUID). */
  providerPlaceId: string;
  provider: GeoProviderId;
  label: string;
  secondaryLabel: string | null;
  types: string[];
  kind: GeoKind;
  latitude?: number | null;
  longitude?: number | null;
};

export type ProviderPlaceDetails = {
  providerPlaceId: string;
  provider: GeoProviderId;
  name: string | null;
  formattedAddress: string | null;
  country: string;
  countryCode: string | null;
  region: string | null;
  city: string;
  district: string | null;
  latitude: number | null;
  longitude: number | null;
  /** Center point (same as lat/lng when set). Prepared for multi-geometry. */
  center: { lat: number; lng: number } | null;
  viewport: GeoViewport | null;
  /** Reserved for district/city polygons. */
  polygon: GeoPolygon | null;
  plusCode: string | null;
  types: string[];
  kind: GeoKind;
  rating: number | null;
  website: string | null;
  phone: string | null;
  openingHours: unknown | null;
  timezone: string | null;
};

export type GeoProviderCapabilities = {
  autocomplete: boolean;
  placeDetails: boolean;
  reverseGeocode: boolean;
  nearby: boolean;
  forwardGeocode: boolean;
};

export interface GeoProvider {
  readonly id: GeoProviderId;
  readonly name: string;
  isConfigured(): boolean;
  capabilities(): GeoProviderCapabilities;

  autocomplete(input: {
    query: string;
    sessionToken?: string;
    country?: string | null;
    proximity?: { lat: number; lng: number } | null;
  }): Promise<ProviderPrediction[]>;

  placeDetails(input: {
    providerPlaceId: string;
    sessionToken?: string;
  }): Promise<ProviderPlaceDetails | null>;

  reverseGeocode(input: {
    latitude: number;
    longitude: number;
  }): Promise<ProviderPlaceDetails | null>;

  nearby?(input: {
    latitude: number;
    longitude: number;
    radiusMeters?: number;
    query?: string;
  }): Promise<ProviderPrediction[]>;

  forwardGeocode?(query: string): Promise<ProviderPlaceDetails | null>;
}
