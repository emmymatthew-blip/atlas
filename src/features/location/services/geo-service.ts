import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  getActiveGeoProvider,
  type GeoProviderId,
  type ProviderPlaceDetails,
} from "@/features/location/providers";
import {
  geoCacheKey,
  readGeoCache,
  writeGeoCache,
} from "@/features/location/services/geo-cache";
import { listLocations, listPlaces } from "@/features/location/services/location-service";
import type {
  AtlasGeoSelection,
  LocationSuggestion,
} from "@/features/location/types/geo";
import { haversineKm } from "@/features/location/utils/geo";
import {
  boundsCenter,
  type SearchThisAreaRequest,
  type UseThisAreaRequest,
} from "@/features/location/lib/map-area";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function currencyForCountry(code: string | null) {
  if (!code) return null;
  const map: Record<string, string> = {
    NG: "NGN",
    GH: "GHS",
    KE: "KES",
    ZA: "ZAR",
    US: "USD",
    GB: "GBP",
  };
  return map[code.toUpperCase()] ?? null;
}

/** Rough IANA timezone hint from country — refine later with provider timezone. */
function timezoneForCountry(code: string | null) {
  if (!code) return null;
  const map: Record<string, string> = {
    NG: "Africa/Lagos",
    GH: "Africa/Accra",
    KE: "Africa/Nairobi",
    ZA: "Africa/Johannesburg",
    US: "America/New_York",
    GB: "Europe/London",
  };
  return map[code.toUpperCase()] ?? null;
}

function providerIdField(provider: GeoProviderId) {
  switch (provider) {
    case "google":
      return "googlePlaceId" as const;
    case "mapbox":
      return "mapboxPlaceId" as const;
    case "openstreetmap":
      return "osmPlaceId" as const;
    case "here":
      return "herePlaceId" as const;
    default:
      return null;
  }
}

function suggestionIconKind(
  types: string[],
  kind: LocationSuggestion["kind"],
): LocationSuggestion["icon"] {
  if (kind === "administrative") return "pin";
  if (types.some((t) => t.includes("park") || t === "natural_feature")) {
    return "park";
  }
  if (
    types.some((t) =>
      ["shopping_mall", "store", "lodging", "restaurant", "establishment"].includes(
        t,
      ),
    ) ||
    kind === "poi"
  ) {
    return "landmark";
  }
  return "pin";
}

async function atlasFallbackSuggestions(
  query: string,
): Promise<LocationSuggestion[]> {
  const [locations, places] = await Promise.all([
    listLocations(12, { q: query }),
    listPlaces(12, { q: query }),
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

async function upsertLocationFromDetails(
  details: ProviderPlaceDetails,
) {
  const field = providerIdField(details.provider);
  const providerId = details.providerPlaceId;

  const existing = await prisma.location.findFirst({
    where: {
      OR: [
        ...(field && providerId
          ? [{ [field]: providerId } as Prisma.LocationWhereInput]
          : []),
        {
          country: { equals: details.country, mode: "insensitive" },
          city: { equals: details.city, mode: "insensitive" },
          ...(details.district
            ? {
                district: {
                  equals: details.district,
                  mode: "insensitive" as const,
                },
              }
            : { district: null }),
        },
      ],
    },
  });

  const centerLat = details.center?.lat ?? details.latitude;
  const centerLng = details.center?.lng ?? details.longitude;
  const isArea = details.kind !== "poi";

  const baseData = {
    region: details.region,
    countryCode: details.countryCode,
    address: details.formattedAddress,
    formattedAddress: details.formattedAddress,
    latitude: centerLat,
    longitude: centerLng,
    viewport: (details.viewport as Prisma.InputJsonValue | null) ?? undefined,
    polygon: (details.polygon as Prisma.InputJsonValue | null) ?? undefined,
    plusCode: details.plusCode,
    currencyCode: currencyForCountry(details.countryCode),
    timezone: details.timezone ?? timezoneForCountry(details.countryCode),
    ...(field && isArea && providerId ? { [field]: providerId } : {}),
  };

  if (existing) {
    const existingProviderId = field
      ? (existing[field] as string | null | undefined)
      : null;
    return prisma.location.update({
      where: { id: existing.id },
      data: {
        region: details.region ?? existing.region,
        countryCode: details.countryCode ?? existing.countryCode,
        address: details.formattedAddress ?? existing.address,
        formattedAddress:
          details.formattedAddress ?? existing.formattedAddress,
        latitude: centerLat ?? existing.latitude,
        longitude: centerLng ?? existing.longitude,
        viewport:
          (details.viewport as Prisma.InputJsonValue | null) ??
          (existing.viewport as Prisma.InputJsonValue | null) ??
          undefined,
        polygon:
          (details.polygon as Prisma.InputJsonValue | null) ??
          (existing.polygon as Prisma.InputJsonValue | null) ??
          undefined,
        plusCode: details.plusCode ?? existing.plusCode,
        currencyCode:
          existing.currencyCode ?? currencyForCountry(details.countryCode),
        timezone:
          existing.timezone ??
          details.timezone ??
          timezoneForCountry(details.countryCode),
        ...(field && isArea && providerId && !existingProviderId
          ? { [field]: providerId }
          : {}),
      },
    });
  }

  return prisma.location.create({
    data: {
      country: details.country,
      city: details.city,
      district: details.district,
      ...baseData,
    },
  });
}

async function upsertPlaceFromDetails(
  details: ProviderPlaceDetails,
  locationId: string,
) {
  const field = providerIdField(details.provider);
  const providerId = details.providerPlaceId;
  const name = details.name ?? details.formattedAddress ?? "Place";

  const existing = field
    ? await prisma.place.findFirst({
        where: { [field]: providerId } as Prisma.PlaceWhereInput,
      })
    : null;

  const data = {
    name,
    locationId,
    formattedAddress: details.formattedAddress,
    rating: details.rating,
    types: details.types,
    website: details.website,
    phone: details.phone,
    openingHours:
      (details.openingHours as Prisma.InputJsonValue | null) ?? undefined,
    latitude: details.latitude,
    longitude: details.longitude,
    placeType: details.types[0] ?? null,
    deletedAt: null,
    ...(field ? { [field]: providerId } : {}),
  };

  if (existing) {
    return prisma.place.update({ where: { id: existing.id }, data });
  }

  const baseSlug = slugify(name) || "place";
  let slug = baseSlug;
  let n = 1;
  while (await prisma.place.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${n++}`;
  }

  return prisma.place.create({
    data: {
      ...data,
      slug,
      description: details.formattedAddress,
    },
  });
}

function selectionFromLocation(
  location: {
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
  },
  source: AtlasGeoSelection["source"],
  place?: { id: string; name: string; formattedAddress: string | null } | null,
): AtlasGeoSelection {
  return {
    locationId: location.id,
    placeId: place?.id ?? null,
    label: place?.name
      ?? [location.district, location.city].filter(Boolean).join(", "),
    formattedAddress:
      place?.formattedAddress ?? location.formattedAddress,
    latitude: location.latitude,
    longitude: location.longitude,
    source,
    isPlace: Boolean(place),
    country: location.country,
    region: location.region,
    city: location.city,
    district: location.district,
    timezone: location.timezone,
    currencyCode: location.currencyCode,
  };
}

function withDistances(
  suggestions: LocationSuggestion[],
  origin?: { lat: number; lng: number } | null,
): LocationSuggestion[] {
  if (!origin) return suggestions;
  return suggestions
    .map((row) => {
      if (row.latitude == null || row.longitude == null) return row;
      const distanceKm = haversineKm(
        origin.lat,
        origin.lng,
        row.latitude,
        row.longitude,
      );
      return { ...row, distanceKm };
    })
    .sort((a, b) => {
      if (a.distanceKm == null && b.distanceKm == null) return 0;
      if (a.distanceKm == null) return 1;
      if (b.distanceKm == null) return -1;
      return a.distanceKm - b.distanceKm;
    });
}

/**
 * Atlas GeoService — single entry point for geography.
 * Providers supply where; Atlas normalizes and owns what.
 */
export const GeoService = {
  getProvider() {
    return getActiveGeoProvider();
  },

  async autocomplete(input: {
    query: string;
    sessionToken?: string;
    latitude?: number | null;
    longitude?: number | null;
    /** Bias / context city label — does not hard-filter. */
    cityContext?: string | null;
  }): Promise<{
    suggestions: LocationSuggestion[];
    source: "provider" | "atlas" | "cache" | "offline";
    provider: GeoProviderId | null;
  }> {
    const query = input.query.trim();
    if (query.length < 2) {
      return { suggestions: [], source: "atlas", provider: null };
    }

    const origin =
      input.latitude != null && input.longitude != null
        ? { lat: input.latitude, lng: input.longitude }
        : null;

    const cacheKey = geoCacheKey("autocomplete", [
      query,
      origin?.lat.toFixed(3) ?? "",
      origin?.lng.toFixed(3) ?? "",
      input.cityContext ?? "",
    ]);
    const cached = await readGeoCache<{
      suggestions: LocationSuggestion[];
      provider: GeoProviderId | null;
    }>("autocomplete", cacheKey);
    if (cached) {
      return {
        suggestions: withDistances(cached.suggestions, origin),
        source: "cache",
        provider: cached.provider,
      };
    }

    const provider = getActiveGeoProvider();
    let suggestions: LocationSuggestion[] = [];
    let source: "provider" | "atlas" | "offline" = "offline";

    if (provider) {
      try {
        const predictions = await provider.autocomplete({
          query: input.cityContext
            ? `${query} ${input.cityContext}`
            : query,
          sessionToken: input.sessionToken,
          proximity: origin,
        });
        if (predictions.length > 0) {
          source = "provider";
          suggestions = predictions.map((p) => ({
            id: `${p.provider}:${p.providerPlaceId}`,
            label: p.label,
            secondaryLabel: p.secondaryLabel,
            source: "provider" as const,
            provider: p.provider,
            providerPlaceId: p.providerPlaceId,
            locationId: null,
            placeId: null,
            types: p.types,
            kind: p.kind,
            icon: suggestionIconKind(p.types, p.kind),
            latitude: p.latitude ?? null,
            longitude: p.longitude ?? null,
            categoryLabel:
              p.kind === "administrative"
                ? "Area"
                : p.kind === "poi"
                  ? "Place"
                  : null,
          }));
        }
      } catch (error) {
        console.warn("[atlas:geo] autocomplete provider failed", error);
      }
    }

    if (suggestions.length === 0) {
      suggestions = await atlasFallbackSuggestions(query);
      source = provider ? "atlas" : "offline";
    }

    suggestions = withDistances(suggestions, origin);

    await writeGeoCache({
      type: "autocomplete",
      key: cacheKey,
      query,
      provider: provider?.id ?? "atlas",
      payload: { suggestions, provider: provider?.id ?? null },
    });

    return {
      suggestions,
      source: source === "provider" ? "provider" : source,
      provider: provider?.id ?? null,
    };
  },

  async resolve(input: {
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
      const place = await prisma.place.findFirst({
        where: { id: input.placeId, deletedAt: null },
        include: { location: true },
      });
      if (!place?.locationId || !place.location) return null;
      return selectionFromLocation(place.location, "atlas", {
        id: place.id,
        name: place.name,
        formattedAddress: place.formattedAddress,
      });
    }

    const externalId = input.providerPlaceId ?? input.googlePlaceId ?? null;

    if (input.locationId && !externalId) {
      const location = await prisma.location.findUnique({
        where: { id: input.locationId },
      });
      if (!location) return null;
      return selectionFromLocation(location, "atlas");
    }

    if (!externalId) return null;

    const providerId = (input.provider ?? "google") as GeoProviderId;
    const field = providerIdField(providerId);

    if (field) {
      const cachedPlace = await prisma.place.findFirst({
        where: {
          deletedAt: null,
          [field]: externalId,
        } as Prisma.PlaceWhereInput,
      });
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

      const cachedLocation = await prisma.location.findFirst({
        where: { [field]: externalId } as Prisma.LocationWhereInput,
      });
      if (cachedLocation) {
        return selectionFromLocation(cachedLocation, "provider");
      }
    }

    const detailsKey = geoCacheKey("place_details", [providerId, externalId]);
    let details =
      (await readGeoCache<ProviderPlaceDetails>(
        "place_details",
        detailsKey,
      )) ?? null;

    if (!details) {
      const provider = getActiveGeoProvider();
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
    return this.normalizeAndPersist(details);
  },

  async reverseGeocode(input: {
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
    const cached = await readGeoCache<AtlasGeoSelection>(
      "reverse_geocode",
      cacheKey,
    );
    if (cached) return cached;

    // Prefer nearby Atlas location within ~2km when provider offline
    const atlasNear = await this.findNearestAtlasLocation(lat, lng, 2);
    const provider = getActiveGeoProvider();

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

    // Force coordinates to device GPS (more accurate than geocode centroid)
    details = {
      ...details,
      latitude: lat,
      longitude: lng,
      center: { lat, lng },
      kind:
        details.kind === "poi" ? "administrative" : details.kind || "administrative",
    };

    const selection = await this.normalizeAndPersist(details);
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
  },

  async nearby(input: {
    latitude: number;
    longitude: number;
    radiusMeters?: number;
    query?: string;
  }): Promise<{
    suggestions: LocationSuggestion[];
    source: "provider" | "atlas" | "cache" | "offline";
    categories: Array<{ id: string; label: string; query: string }>;
  }> {
    const categories = [
      { id: "restaurants", label: "Restaurants", query: "restaurant" },
      { id: "businesses", label: "Businesses", query: "business" },
      { id: "events", label: "Events", query: "event venue" },
      { id: "deals", label: "Deals", query: "shopping mall" },
      { id: "popular", label: "Popular places", query: "point of interest" },
    ];

    const cacheKey = geoCacheKey("nearby", [
      input.latitude.toFixed(4),
      input.longitude.toFixed(4),
      input.radiusMeters ?? 2500,
      input.query ?? "popular",
    ]);
    const cached = await readGeoCache<LocationSuggestion[]>("nearby", cacheKey);
    if (cached) {
      return {
        suggestions: withDistances(cached, {
          lat: input.latitude,
          lng: input.longitude,
        }),
        source: "cache",
        categories,
      };
    }

    const origin = { lat: input.latitude, lng: input.longitude };
    const provider = getActiveGeoProvider();
    if (provider?.nearby) {
      try {
        const rows = await provider.nearby({
          ...input,
          query: input.query ?? "point of interest",
          radiusMeters: input.radiusMeters ?? 2500,
        });
        if (rows.length > 0) {
          const suggestions = withDistances(
            rows.map((p) => ({
              id: `${p.provider}:${p.providerPlaceId}`,
              label: p.label,
              secondaryLabel: p.secondaryLabel,
              source: "provider" as const,
              provider: p.provider,
              providerPlaceId: p.providerPlaceId,
              locationId: null,
              placeId: null,
              types: p.types,
              kind: p.kind,
              icon: suggestionIconKind(p.types, p.kind),
              latitude: p.latitude ?? null,
              longitude: p.longitude ?? null,
              categoryLabel: p.types[0]?.replace(/_/g, " ") ?? "Nearby",
            })),
            origin,
          );
          await writeGeoCache({
            type: "nearby",
            key: cacheKey,
            provider: provider.id,
            payload: suggestions,
          });
          return { suggestions, source: "provider", categories };
        }
      } catch (error) {
        console.warn("[atlas:geo] nearby failed", error);
      }
    }

    const atlas = withDistances(
      await atlasFallbackSuggestions(input.query ?? ""),
      origin,
    );
    return {
      suggestions: atlas,
      source: provider ? "atlas" : "offline",
      categories,
    };
  },

  /** Prefetch provider details into GeoCache without creating Atlas rows. */
  async prefetchDetails(input: {
    providerPlaceId: string;
    provider?: GeoProviderId | null;
    sessionToken?: string;
  }) {
    const providerId = input.provider ?? getActiveGeoProvider()?.id ?? "google";
    const detailsKey = geoCacheKey("place_details", [
      providerId,
      input.providerPlaceId,
    ]);
    const cached = await readGeoCache("place_details", detailsKey);
    if (cached) return { cached: true };
    const provider = getActiveGeoProvider();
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
  },

  /**
   * Future map mode: search within current map bounds.
   * Architecture only — no picker UI yet.
   */
  async searchThisArea(input: SearchThisAreaRequest) {
    const center = input.center ?? boundsCenter(input.bounds);
    return this.autocomplete({
      query: input.query?.trim() || "popular places",
      latitude: center.lat,
      longitude: center.lng,
    });
  },

  /**
   * Future map mode: resolve the visible map area to an Atlas Location.
   */
  async useThisArea(input: UseThisAreaRequest) {
    const selection = await this.reverseGeocode({
      latitude: input.center.lat,
      longitude: input.center.lng,
    });
    return {
      selection,
      bounds: input.bounds,
      center: input.center,
    };
  },

  async normalizeAndPersist(
    details: ProviderPlaceDetails,
  ): Promise<AtlasGeoSelection | null> {
    const location = await upsertLocationFromDetails(details);
    let placeId: string | null = null;
    let label = [details.district, details.city].filter(Boolean).join(", ");
    let isPlace = false;

    if (details.kind === "poi" && (details.name || details.formattedAddress)) {
      const place = await upsertPlaceFromDetails(details, location.id);
      placeId = place.id;
      label = place.name;
      isPlace = true;
    }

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
      timezone: location.timezone ?? details.timezone,
      currencyCode: location.currencyCode,
    };
  },

  async findNearestAtlasLocation(
    lat: number,
    lng: number,
    maxKm: number,
  ) {
    const locations = await prisma.location.findMany({
      where: {
        latitude: { not: null },
        longitude: { not: null },
      },
      take: 200,
    });

    let best: (typeof locations)[number] | null = null;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const loc of locations) {
      if (loc.latitude == null || loc.longitude == null) continue;
      const dLat = ((loc.latitude - lat) * Math.PI) / 180;
      const dLng = ((loc.longitude - lng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat * Math.PI) / 180) *
          Math.cos((loc.latitude * Math.PI) / 180) *
          Math.sin(dLng / 2) ** 2;
      const km = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (km < bestDist) {
        bestDist = km;
        best = loc;
      }
    }
    if (best && bestDist <= maxKm) return best;
    return null;
  },
};

/** @deprecated Prefer GeoService.autocomplete */
export async function autocompleteLocations(input: {
  query: string;
  sessionToken?: string;
}) {
  const result = await GeoService.autocomplete(input);
  return {
    suggestions: result.suggestions,
    source:
      result.source === "provider"
        ? ("google" as const)
        : result.source === "cache"
          ? ("cache" as const)
          : ("atlas" as const),
  };
}

/** @deprecated Prefer GeoService.resolve */
export async function resolveLocationSelection(input: {
  googlePlaceId?: string | null;
  providerPlaceId?: string | null;
  provider?: GeoProviderId | null;
  locationId?: string | null;
  placeId?: string | null;
  sessionToken?: string;
}) {
  return GeoService.resolve(input);
}
