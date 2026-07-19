import type {
  GeoKind,
  GeoProvider,
  GeoProviderCapabilities,
  GeoViewport,
  ProviderPlaceDetails,
  ProviderPrediction,
} from "./types";

const AUTOCOMPLETE_URL =
  "https://maps.googleapis.com/maps/api/place/autocomplete/json";
const DETAILS_URL = "https://maps.googleapis.com/maps/api/place/details/json";
const GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json";
const NEARBY_URL =
  "https://maps.googleapis.com/maps/api/place/nearbysearch/json";

type AddressComponent = {
  long_name: string;
  short_name: string;
  types: string[];
};

function apiKey() {
  const key = process.env.GOOGLE_MAPS_API_KEY?.trim();
  if (!key) throw new Error("GOOGLE_MAPS_API_KEY is not configured");
  return key;
}

function component(
  components: AddressComponent[],
  type: string,
  short = false,
) {
  const row = components.find((c) => c.types.includes(type));
  if (!row) return null;
  return short ? row.short_name : row.long_name;
}

function inferKind(types: string[]): GeoKind {
  if (
    types.some((t) =>
      [
        "establishment",
        "point_of_interest",
        "premise",
        "shopping_mall",
        "lodging",
        "restaurant",
        "store",
        "tourist_attraction",
        "park",
      ].includes(t),
    )
  ) {
    return "poi";
  }
  if (
    types.some((t) =>
      [
        "locality",
        "sublocality",
        "neighborhood",
        "administrative_area_level_1",
        "administrative_area_level_2",
        "administrative_area_level_3",
        "postal_code",
        "country",
      ].includes(t),
    )
  ) {
    return "administrative";
  }
  if (types.includes("street_address") || types.includes("route")) {
    return "address";
  }
  return "unknown";
}

function parseDetails(input: {
  providerPlaceId: string;
  name?: string | null;
  formattedAddress?: string | null;
  addressComponents?: AddressComponent[];
  geometry?: {
    location?: { lat: number; lng: number };
    viewport?: {
      northeast: { lat: number; lng: number };
      southwest: { lat: number; lng: number };
    };
  } | null;
  types?: string[];
  rating?: number | null;
  website?: string | null;
  formattedPhoneNumber?: string | null;
  openingHours?: unknown;
  plusCode?: { global_code?: string } | null;
}): ProviderPlaceDetails {
  const components = input.addressComponents ?? [];
  const country = component(components, "country") ?? "Unknown";
  const countryCode = component(components, "country", true);
  const region =
    component(components, "administrative_area_level_1") ??
    component(components, "administrative_area_level_2");
  const city =
    component(components, "locality") ??
    component(components, "postal_town") ??
    component(components, "administrative_area_level_2") ??
    component(components, "sublocality") ??
    "Unknown";
  const district =
    component(components, "sublocality_level_1") ??
    component(components, "sublocality") ??
    component(components, "neighborhood") ??
    component(components, "administrative_area_level_3");

  const types = input.types ?? [];
  const kind = inferKind(types);
  const lat = input.geometry?.location?.lat ?? null;
  const lng = input.geometry?.location?.lng ?? null;
  const viewport: GeoViewport | null = input.geometry?.viewport
    ? {
        north: input.geometry.viewport.northeast.lat,
        south: input.geometry.viewport.southwest.lat,
        east: input.geometry.viewport.northeast.lng,
        west: input.geometry.viewport.southwest.lng,
      }
    : null;

  return {
    providerPlaceId: input.providerPlaceId,
    provider: "google",
    name:
      kind === "poi"
        ? (input.name ?? input.formattedAddress ?? null)
        : (input.name ?? null),
    formattedAddress: input.formattedAddress ?? null,
    country,
    countryCode,
    region,
    city,
    district,
    latitude: lat,
    longitude: lng,
    center: lat != null && lng != null ? { lat, lng } : null,
    viewport,
    polygon: null,
    plusCode: input.plusCode?.global_code ?? null,
    types,
    kind,
    rating: input.rating ?? null,
    website: input.website ?? null,
    phone: input.formattedPhoneNumber ?? null,
    openingHours: input.openingHours ?? null,
    timezone: null,
  };
}

export class GoogleMapsProvider implements GeoProvider {
  readonly id = "google" as const;
  readonly name = "Google Maps Platform";

  isConfigured() {
    return Boolean(process.env.GOOGLE_MAPS_API_KEY?.trim());
  }

  capabilities(): GeoProviderCapabilities {
    const ready = this.isConfigured();
    return {
      autocomplete: ready,
      placeDetails: ready,
      reverseGeocode: ready,
      nearby: ready,
      forwardGeocode: ready,
    };
  }

  async autocomplete(input: {
    query: string;
    sessionToken?: string;
    country?: string | null;
  }): Promise<ProviderPrediction[]> {
    if (!this.isConfigured()) return [];

    const params = new URLSearchParams({
      input: input.query,
      key: apiKey(),
      language: "en",
    });
    const country =
      input.country?.trim() ||
      process.env.GOOGLE_MAPS_DEFAULT_COUNTRY?.trim() ||
      "";
    if (country) params.set("components", `country:${country.toLowerCase()}`);
    if (input.sessionToken) params.set("sessiontoken", input.sessionToken);

    const response = await fetch(`${AUTOCOMPLETE_URL}?${params}`, {
      next: { revalidate: 0 },
    });
    if (!response.ok) return [];

    const payload = (await response.json()) as {
      status: string;
      predictions?: Array<{
        place_id: string;
        description: string;
        structured_formatting?: {
          main_text?: string;
          secondary_text?: string;
        };
        types?: string[];
      }>;
    };

    if (payload.status !== "OK" && payload.status !== "ZERO_RESULTS") {
      console.warn("[atlas:geo:google] autocomplete", payload.status);
      return [];
    }

    return (payload.predictions ?? []).map((row) => {
      const types = row.types ?? [];
      return {
        providerPlaceId: row.place_id,
        provider: "google" as const,
        label: row.structured_formatting?.main_text ?? row.description,
        secondaryLabel: row.structured_formatting?.secondary_text ?? null,
        types,
        kind: inferKind(types),
      };
    });
  }

  async placeDetails(input: {
    providerPlaceId: string;
    sessionToken?: string;
  }): Promise<ProviderPlaceDetails | null> {
    if (!this.isConfigured()) return null;

    const params = new URLSearchParams({
      place_id: input.providerPlaceId,
      key: apiKey(),
      language: "en",
      fields: [
        "place_id",
        "name",
        "formatted_address",
        "address_component",
        "geometry",
        "type",
        "rating",
        "website",
        "formatted_phone_number",
        "opening_hours",
        "plus_code",
      ].join(","),
    });
    if (input.sessionToken) params.set("sessiontoken", input.sessionToken);

    const response = await fetch(`${DETAILS_URL}?${params}`, {
      next: { revalidate: 0 },
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as {
      status: string;
      result?: {
        name?: string;
        formatted_address?: string;
        address_components?: AddressComponent[];
        geometry?: {
          location?: { lat: number; lng: number };
          viewport?: {
            northeast: { lat: number; lng: number };
            southwest: { lat: number; lng: number };
          };
        };
        types?: string[];
        rating?: number;
        website?: string;
        formatted_phone_number?: string;
        opening_hours?: unknown;
        plus_code?: { global_code?: string };
      };
    };

    if (payload.status !== "OK" || !payload.result) {
      console.warn("[atlas:geo:google] details", payload.status);
      return null;
    }

    const result = payload.result;
    return parseDetails({
      providerPlaceId: input.providerPlaceId,
      name: result.name,
      formattedAddress: result.formatted_address,
      addressComponents: result.address_components,
      geometry: result.geometry,
      types: result.types,
      rating: result.rating,
      website: result.website,
      formattedPhoneNumber: result.formatted_phone_number,
      openingHours: result.opening_hours,
      plusCode: result.plus_code,
    });
  }

  async reverseGeocode(input: {
    latitude: number;
    longitude: number;
  }): Promise<ProviderPlaceDetails | null> {
    if (!this.isConfigured()) return null;

    const params = new URLSearchParams({
      latlng: `${input.latitude},${input.longitude}`,
      key: apiKey(),
      language: "en",
    });

    const response = await fetch(`${GEOCODE_URL}?${params}`, {
      next: { revalidate: 0 },
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as {
      status: string;
      results?: Array<{
        place_id?: string;
        formatted_address?: string;
        address_components?: AddressComponent[];
        geometry?: {
          location?: { lat: number; lng: number };
          viewport?: {
            northeast: { lat: number; lng: number };
            southwest: { lat: number; lng: number };
          };
        };
        types?: string[];
        plus_code?: { global_code?: string };
      }>;
    };

    if (payload.status !== "OK" || !payload.results?.[0]) return null;
    const result = payload.results[0];
    return parseDetails({
      providerPlaceId: result.place_id ?? `rev:${input.latitude},${input.longitude}`,
      name: result.formatted_address,
      formattedAddress: result.formatted_address,
      addressComponents: result.address_components,
      geometry: result.geometry ?? {
        location: { lat: input.latitude, lng: input.longitude },
      },
      types: result.types,
      plusCode: result.plus_code,
    });
  }

  async nearby(input: {
    latitude: number;
    longitude: number;
    radiusMeters?: number;
    query?: string;
  }): Promise<ProviderPrediction[]> {
    if (!this.isConfigured()) return [];

    const params = new URLSearchParams({
      location: `${input.latitude},${input.longitude}`,
      radius: String(input.radiusMeters ?? 1500),
      key: apiKey(),
      language: "en",
    });
    if (input.query?.trim()) params.set("keyword", input.query.trim());

    const response = await fetch(`${NEARBY_URL}?${params}`, {
      next: { revalidate: 0 },
    });
    if (!response.ok) return [];

    const payload = (await response.json()) as {
      status: string;
      results?: Array<{
        place_id: string;
        name: string;
        vicinity?: string;
        types?: string[];
      }>;
    };

    if (payload.status !== "OK" && payload.status !== "ZERO_RESULTS") {
      console.warn("[atlas:geo:google] nearby", payload.status);
      return [];
    }

    return (payload.results ?? []).slice(0, 12).map((row) => {
      const types = row.types ?? [];
      const geometry = (
        row as {
          geometry?: { location?: { lat: number; lng: number } };
        }
      ).geometry;
      return {
        providerPlaceId: row.place_id,
        provider: "google" as const,
        label: row.name,
        secondaryLabel: row.vicinity ?? null,
        types,
        kind: inferKind(types),
        latitude: geometry?.location?.lat ?? null,
        longitude: geometry?.location?.lng ?? null,
      };
    });
  }

  async forwardGeocode(query: string): Promise<ProviderPlaceDetails | null> {
    if (!this.isConfigured()) return null;

    const params = new URLSearchParams({
      address: query,
      key: apiKey(),
      language: "en",
    });
    const country = process.env.GOOGLE_MAPS_DEFAULT_COUNTRY?.trim();
    if (country) params.set("components", `country:${country.toLowerCase()}`);

    const response = await fetch(`${GEOCODE_URL}?${params}`, {
      next: { revalidate: 0 },
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as {
      status: string;
      results?: Array<{
        place_id?: string;
        formatted_address?: string;
        address_components?: AddressComponent[];
        geometry?: {
          location?: { lat: number; lng: number };
          viewport?: {
            northeast: { lat: number; lng: number };
            southwest: { lat: number; lng: number };
          };
        };
        types?: string[];
        plus_code?: { global_code?: string };
      }>;
    };

    if (payload.status !== "OK" || !payload.results?.[0]) return null;
    const result = payload.results[0];
    return parseDetails({
      providerPlaceId:
        result.place_id ?? `fwd:${query.slice(0, 40)}`,
      name: result.formatted_address,
      formattedAddress: result.formatted_address,
      addressComponents: result.address_components,
      geometry: result.geometry,
      types: result.types,
      plusCode: result.plus_code,
    });
  }
}

export const googleMapsProvider = new GoogleMapsProvider();
