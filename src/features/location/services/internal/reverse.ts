import type { ProviderPlaceDetails } from "@/features/location/providers";
import { getProviderFor } from "@/features/location/providers";
import { selectionFromLocation } from "@/features/location/lib/selection";
import {
  geoCacheKey,
  readGeoCache,
  writeGeoCache,
  dedupeGeoRequest,
} from "@/features/location/services/geo-cache";
import { findNearestAtlasLocation } from "@/features/location/repositories/location-repository";
import type { AtlasGeoSelection } from "@/features/location/types/geo";
import { normalizeAndPersist } from "./location-normalizer";

export async function reverseGeocodeGeo(input: {
  latitude: number;
  longitude: number;
}): Promise<AtlasGeoSelection | null> {
  const lat = Number(input.latitude);
  const lng = Number(input.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const cacheKey = geoCacheKey("reverse_geocode", [
    lat.toFixed(5),
    lng.toFixed(5),
  ]);

  return dedupeGeoRequest(`reverse:${cacheKey}`, async () => {
    const cached = await readGeoCache<AtlasGeoSelection>(
      "reverse_geocode",
      cacheKey,
    );
    if (cached) return cached;

    const atlasNear = await findNearestAtlasLocation(lat, lng, 2);
    const provider = getProviderFor("reverseGeocode");

    if (!provider) {
      if (atlasNear) {
        const selection = selectionFromLocation(atlasNear, "atlas");
        await writeGeoCache({
          type: "reverse_geocode",
          key: cacheKey,
          provider: "atlas",
          payload: selection,
        });
        return selection;
      }
      return null;
    }

    let details: ProviderPlaceDetails | null = null;
    try {
      details = await provider.reverseGeocode({
        latitude: lat,
        longitude: lng,
      });
    } catch (error) {
      console.warn("[atlas:geo] reverse geocode failed", error);
    }

    if (!details) {
      if (atlasNear) {
        return selectionFromLocation(atlasNear, "atlas");
      }
      return null;
    }

    details = {
      ...details,
      latitude: lat,
      longitude: lng,
      center: { lat, lng },
      kind:
        details.kind === "poi"
          ? "administrative"
          : details.kind || "administrative",
    };

    const selection = await normalizeAndPersist(details);
    if (selection) {
      const withCoords = {
        ...selection,
        latitude: lat,
        longitude: lng,
        source: "provider" as const,
      };
      await writeGeoCache({
        type: "reverse_geocode",
        key: cacheKey,
        provider: provider.id,
        payload: withCoords,
      });
      return withCoords;
    }
    return null;
  });
}
