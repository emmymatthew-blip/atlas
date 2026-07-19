import type { ProviderPlaceDetails } from "@/features/location/providers";
import type { AtlasGeoSelection } from "@/features/location/types/geo";
import { selectionFromLocation } from "@/features/location/lib/selection";
import { resolveTimezone } from "@/features/location/lib/timezone";
import {
  upsertLocation,
  upsertPlace,
} from "@/features/location/repositories/location-repository";

export async function normalizeAndPersist(
  details: ProviderPlaceDetails,
): Promise<AtlasGeoSelection | null> {
  const location = await upsertLocation(details);
  let placeId: string | null = null;
  let label = [details.district, details.city].filter(Boolean).join(", ");
  let isPlace = false;

  if (details.kind === "poi" && (details.name || details.formattedAddress)) {
    const place = await upsertPlace(details, location.id);
    placeId = place.id;
    label = place.name;
    isPlace = true;
  }

  const timezone = resolveTimezone({
    providerTimezone: details.timezone,
    storedTimezone: location.timezone,
    countryCode: details.countryCode ?? location.countryCode,
  });

  return {
    locationId: location.id,
    placeId,
    label,
    formattedAddress: details.formattedAddress,
    latitude: details.latitude,
    longitude: details.longitude,
    source: "provider",
    isPlace,
    country: details.country,
    region: details.region,
    city: details.city,
    district: details.district,
    timezone,
    currencyCode: location.currencyCode,
  };
}

export { selectionFromLocation };
