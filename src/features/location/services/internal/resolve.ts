import type { GeoProviderId, ProviderPlaceDetails } from "@/features/location/providers";
import { getProviderFor } from "@/features/location/providers";
import { providerIdField } from "@/features/location/lib/provider-id";
import { selectionFromLocation } from "@/features/location/lib/selection";
import {
  geoCacheKey,
  readGeoCache,
  writeGeoCache,
  dedupeGeoRequest,
} from "@/features/location/services/geo-cache";
import {
  findLocation,
  findLocationByProviderId,
  findPlace,
  findPlaceByProviderId,
} from "@/features/location/repositories/location-repository";
import type { AtlasGeoSelection } from "@/features/location/types/geo";
import { normalizeAndPersist } from "./location-normalizer";

export async function resolveGeo(input: {
  providerPlaceId?: string | null;
  provider?: GeoProviderId | null;
  /** @deprecated use providerPlaceId */
  googlePlaceId?: string | null;
  locationId?: string | null;
  placeId?: string | null;
  sessionToken?: string;
  latitude?: number | null;
  longitude?: number | null;
}): Promise<AtlasGeoSelection | null> {
  if (input.placeId) {
    const place = await findPlace(input.placeId);
    if (!place?.locationId || !place.location) return null;
    return selectionFromLocation(place.location, "atlas", {
      id: place.id,
      name: place.name,
      formattedAddress: place.formattedAddress,
    });
  }

  const externalId = input.providerPlaceId ?? input.googlePlaceId ?? null;

  if (input.locationId && !externalId) {
    const location = await findLocation(input.locationId);
    if (!location) return null;
    return selectionFromLocation(location, "atlas");
  }

  if (!externalId) return null;

  const providerId = (input.provider ?? "google") as GeoProviderId;
  const field = providerIdField(providerId);

  if (field) {
    const cachedPlace = await findPlaceByProviderId(providerId, externalId);
    if (cachedPlace?.locationId) {
      return {
        locationId: cachedPlace.locationId,
        placeId: cachedPlace.id,
        label: cachedPlace.name,
        formattedAddress: cachedPlace.formattedAddress,
        latitude: cachedPlace.latitude,
        longitude: cachedPlace.longitude,
        source: "provider",
        isPlace: true,
      };
    }

    const cachedLocation = await findLocationByProviderId(
      providerId,
      externalId,
    );
    if (cachedLocation) {
      return selectionFromLocation(cachedLocation, "provider");
    }
  }

  const detailsKey = geoCacheKey("place_details", [providerId, externalId]);

  return dedupeGeoRequest(`resolve:${detailsKey}`, async () => {
    let details =
      (await readGeoCache<ProviderPlaceDetails>(
        "place_details",
        detailsKey,
      )) ?? null;

    if (!details) {
      const provider = getProviderFor("placeDetails");
      if (!provider) return null;
      details = await provider.placeDetails({
        providerPlaceId: externalId,
        sessionToken: input.sessionToken,
      });
      if (details) {
        await writeGeoCache({
          type: "place_details",
          key: detailsKey,
          provider: provider.id,
          payload: details,
        });
      }
    }

    if (!details) return null;
    return normalizeAndPersist(details);
  });
}

export async function prefetchDetails(input: {
  providerPlaceId: string;
  provider?: GeoProviderId | null;
  sessionToken?: string;
}) {
  const provider = getProviderFor("placeDetails");
  const providerId = input.provider ?? provider?.id ?? "google";
  const detailsKey = geoCacheKey("place_details", [
    providerId,
    input.providerPlaceId,
  ]);
  const cached = await readGeoCache("place_details", detailsKey);
  if (cached) return { cached: true };
  if (!provider) return { cached: false };
  const details = await provider.placeDetails({
    providerPlaceId: input.providerPlaceId,
    sessionToken: input.sessionToken,
  });
  if (details) {
    await writeGeoCache({
      type: "place_details",
      key: detailsKey,
      provider: provider.id,
      payload: details,
    });
    return { cached: true };
  }
  return { cached: false };
}
