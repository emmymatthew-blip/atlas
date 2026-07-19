import type { GeoProviderId } from "@/features/location/providers";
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

export async function autocompleteGeo(input: {
  query: string;
  sessionToken?: string;
  latitude?: number | null;
  longitude?: number | null;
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

  return dedupeGeoRequest(`autocomplete:${cacheKey}`, async () => {
    const cached = await readGeoCache<{
      suggestions: LocationSuggestion[];
      provider: GeoProviderId | null;
    }>("autocomplete", cacheKey);
    if (cached) {
      return {
        suggestions: withDistances(cached.suggestions, origin),
        source: "cache" as const,
        provider: cached.provider,
      };
    }

    const provider = getProviderFor("autocomplete");
    let suggestions: LocationSuggestion[] = [];
    let source: "provider" | "atlas" | "offline" = "offline";

    if (provider) {
      try {
        const predictions = await provider.autocomplete({
          query: input.cityContext ? `${query} ${input.cityContext}` : query,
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
  });
}
