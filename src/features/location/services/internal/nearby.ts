import { getProviderFor } from "@/features/location/providers";
import {
  geoCacheKey,
  readGeoCache,
  writeGeoCache,
  dedupeGeoRequest,
} from "@/features/location/services/geo-cache";
import { withDistances } from "@/features/location/lib/distance";
import { suggestionIconKind } from "@/features/location/lib/icons";
import type { LocationSuggestion } from "@/features/location/types/geo";
import { atlasFallbackSuggestions } from "./atlas-fallback";

const NEARBY_CATEGORIES = [
  { id: "restaurants", label: "Restaurants", query: "restaurant" },
  { id: "businesses", label: "Businesses", query: "business" },
  { id: "events", label: "Events", query: "event venue" },
  { id: "deals", label: "Deals", query: "shopping mall" },
  { id: "popular", label: "Popular places", query: "point of interest" },
] as const;

export async function nearbyGeo(input: {
  latitude: number;
  longitude: number;
  radiusMeters?: number;
  query?: string;
}): Promise<{
  suggestions: LocationSuggestion[];
  source: "provider" | "atlas" | "cache" | "offline";
  categories: Array<{ id: string; label: string; query: string }>;
}> {
  const categories = NEARBY_CATEGORIES.map((c) => ({ ...c }));

  const cacheKey = geoCacheKey("nearby", [
    input.latitude.toFixed(4),
    input.longitude.toFixed(4),
    input.radiusMeters ?? 2500,
    input.query ?? "popular",
  ]);

  return dedupeGeoRequest(`nearby:${cacheKey}`, async () => {
    const cached = await readGeoCache<LocationSuggestion[]>(
      "nearby",
      cacheKey,
    );
    if (cached) {
      return {
        suggestions: withDistances(cached, {
          lat: input.latitude,
          lng: input.longitude,
        }),
        source: "cache" as const,
        categories,
      };
    }

    const origin = { lat: input.latitude, lng: input.longitude };
    const provider = getProviderFor("nearby");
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
          return { suggestions, source: "provider" as const, categories };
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
      source: provider ? ("atlas" as const) : ("offline" as const),
      categories,
    };
  });
}
