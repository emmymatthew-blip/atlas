import type { AtlasGeoSelection } from "@/features/location/types/geo";

export type LocationSelectionSource = {
  id: string;
  district: string | null;
  city: string;
  country: string;
  region: string | null;
  formattedAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  currencyCode: string | null;
};

export type PlaceSelectionSource = {
  id: string;
  name: string;
  formattedAddress: string | null;
};

export function selectionFromLocation(
  location: LocationSelectionSource,
  source: AtlasGeoSelection["source"],
  place?: PlaceSelectionSource | null,
  overrides?: Partial<
    Pick<AtlasGeoSelection, "timezone" | "latitude" | "longitude">
  >,
): AtlasGeoSelection {
  return {
    locationId: location.id,
    placeId: place?.id ?? null,
    label: place?.name
      ?? [location.district, location.city].filter(Boolean).join(", "),
    formattedAddress: place?.formattedAddress ?? location.formattedAddress,
    latitude: overrides?.latitude ?? location.latitude,
    longitude: overrides?.longitude ?? location.longitude,
    source,
    isPlace: Boolean(place),
    country: location.country,
    region: location.region,
    city: location.city,
    district: location.district,
    timezone: overrides?.timezone ?? location.timezone,
    currencyCode: location.currencyCode,
  };
}
