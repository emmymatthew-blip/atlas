/**
 * @deprecated Use GoogleMapsProvider via GeoService / getActiveGeoProvider().
 * Kept for temporary compatibility; do not call from new code.
 */
export {
  googleMapsProvider as _googleMapsProvider,
} from "@/features/location/providers/google-maps-provider";

import { googleMapsProvider } from "@/features/location/providers/google-maps-provider";
import type { ParsedAddress } from "@/features/location/types/geo";

export function isGoogleMapsConfigured() {
  return googleMapsProvider.isConfigured();
}

export async function googleAutocomplete(input: {
  query: string;
  sessionToken?: string;
  country?: string | null;
}) {
  const rows = await googleMapsProvider.autocomplete(input);
  return rows.map((p) => ({
    placeId: p.providerPlaceId,
    description: [p.label, p.secondaryLabel].filter(Boolean).join(", "),
    mainText: p.label,
    secondaryText: p.secondaryLabel,
    types: p.types,
  }));
}

export async function googlePlaceDetails(input: {
  placeId: string;
  sessionToken?: string;
}): Promise<ParsedAddress | null> {
  const details = await googleMapsProvider.placeDetails({
    providerPlaceId: input.placeId,
    sessionToken: input.sessionToken,
  });
  if (!details) return null;
  return {
    country: details.country,
    countryCode: details.countryCode,
    region: details.region,
    city: details.city,
    district: details.district,
    formattedAddress: details.formattedAddress,
    latitude: details.latitude,
    longitude: details.longitude,
    plusCode: details.plusCode,
    viewport: details.viewport,
    placeName: details.kind === "poi" ? details.name : null,
    types: details.types,
    rating: details.rating,
    website: details.website,
    phone: details.phone,
    openingHours: details.openingHours,
    isEstablishment: details.kind === "poi",
  };
}

export async function googleGeocode(query: string): Promise<ParsedAddress | null> {
  const details = (await googleMapsProvider.forwardGeocode?.(query)) ?? null;
  if (!details) return null;
  return {
    country: details.country,
    countryCode: details.countryCode,
    region: details.region,
    city: details.city,
    district: details.district,
    formattedAddress: details.formattedAddress,
    latitude: details.latitude,
    longitude: details.longitude,
    plusCode: details.plusCode,
    viewport: details.viewport,
    placeName: details.kind === "poi" ? details.name : null,
    types: details.types,
    rating: details.rating,
    website: details.website,
    phone: details.phone,
    openingHours: details.openingHours,
    isEstablishment: details.kind === "poi",
  };
}
