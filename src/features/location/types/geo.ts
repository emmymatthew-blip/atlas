import type { GeoProviderId } from "@/features/location/providers";

export type AtlasGeoSelection = {
  locationId: string;
  placeId: string | null;
  label: string;
  formattedAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  source: "provider" | "atlas" | "google";
  isPlace: boolean;
  country?: string | null;
  region?: string | null;
  city?: string | null;
  district?: string | null;
  timezone?: string | null;
  currencyCode?: string | null;
};

/** Client selection value used by AtlasLocationPicker + recent/saved stores. */
export type AtlasLocationValue = {
  locationId: string;
  placeId: string | null;
  label: string;
  formattedAddress?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  country?: string | null;
  region?: string | null;
  city?: string | null;
  district?: string | null;
  timezone?: string | null;
  currencyCode?: string | null;
};

export type LocationSuggestion = {
  id: string;
  label: string;
  secondaryLabel: string | null;
  source: "provider" | "atlas" | "google";
  provider: GeoProviderId;
  providerPlaceId: string | null;
  /** @deprecated Prefer providerPlaceId */
  googlePlaceId?: string | null;
  locationId: string | null;
  placeId: string | null;
  types: string[];
  kind: "administrative" | "poi" | "address" | "unknown";
  icon: "pin" | "landmark" | "park";
  distanceKm?: number | null;
  categoryLabel?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

/** @deprecated Use ProviderPlaceDetails via GeoService */
export type ParsedAddress = {
  country: string;
  countryCode: string | null;
  region: string | null;
  city: string;
  district: string | null;
  formattedAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  plusCode: string | null;
  viewport: {
    north: number;
    south: number;
    east: number;
    west: number;
  } | null;
  placeName: string | null;
  types: string[];
  rating: number | null;
  website: string | null;
  phone: string | null;
  openingHours: unknown | null;
  isEstablishment: boolean;
};
