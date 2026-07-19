import type { LocationSuggestion } from "@/features/location/types/geo";
import { suggestionIconKind } from "@/features/location/lib/icons";
import {
  searchAtlasLocations,
  searchAtlasPlaces,
} from "@/features/location/repositories/location-repository";

export async function atlasFallbackSuggestions(
  query: string,
): Promise<LocationSuggestion[]> {
  const [locations, places] = await Promise.all([
    searchAtlasLocations(12, { q: query }),
    searchAtlasPlaces(12, { q: query }),
  ]);

  const placeRows: LocationSuggestion[] = places.map((place) => ({
    id: `atlas-place:${place.id}`,
    label: place.name,
    secondaryLabel:
      [place.location?.district, place.location?.city, place.location?.country]
        .filter(Boolean)
        .join(", ") || null,
    source: "atlas" as const,
    provider: "atlas" as const,
    providerPlaceId: null,
    locationId: place.locationId,
    placeId: place.id,
    types: place.placeType ? [place.placeType] : place.types,
    kind: "poi" as const,
    icon: "landmark" as const,
    latitude: place.latitude,
    longitude: place.longitude,
    categoryLabel: place.placeType ?? "Place",
  }));

  const locationRows: LocationSuggestion[] = locations.map((loc) => ({
    id: `atlas-location:${loc.id}`,
    label: [loc.district, loc.city].filter(Boolean).join(", ") || loc.city,
    secondaryLabel:
      [loc.district ? "District" : null, loc.city, loc.country]
        .filter(Boolean)
        .join(" · ") || null,
    source: "atlas" as const,
    provider: "atlas" as const,
    providerPlaceId: null,
    locationId: loc.id,
    placeId: null,
    types: ["locality"],
    kind: "administrative" as const,
    icon: "pin" as const,
    latitude: loc.latitude,
    longitude: loc.longitude,
    categoryLabel: loc.district ? "District" : "City",
  }));

  return [...placeRows, ...locationRows].slice(0, 12);
}
