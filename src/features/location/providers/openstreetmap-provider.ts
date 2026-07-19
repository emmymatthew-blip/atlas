import type {
  GeoProvider,
  GeoProviderCapabilities,
  ProviderPlaceDetails,
  ProviderPrediction,
} from "./types";

/**
 * Future OpenStreetMap / Nominatim provider.
 */
export class OpenStreetMapProvider implements GeoProvider {
  readonly id = "openstreetmap" as const;
  readonly name = "OpenStreetMap";

  isConfigured() {
    return Boolean(process.env.OSM_NOMINATIM_URL?.trim());
  }

  capabilities(): GeoProviderCapabilities {
    return {
      autocomplete: false,
      placeDetails: false,
      reverseGeocode: false,
      nearby: false,
      forwardGeocode: false,
    };
  }

  async autocomplete(): Promise<ProviderPrediction[]> {
    return [];
  }

  async placeDetails(): Promise<ProviderPlaceDetails | null> {
    return null;
  }

  async reverseGeocode(): Promise<ProviderPlaceDetails | null> {
    return null;
  }
}

export const openStreetMapProvider = new OpenStreetMapProvider();
