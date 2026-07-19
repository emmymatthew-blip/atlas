import type {
  GeoProvider,
  GeoProviderCapabilities,
  ProviderPlaceDetails,
  ProviderPrediction,
} from "./types";

/**
 * Future Mapbox provider. Not configured until MAPBOX_ACCESS_TOKEN is set.
 */
export class MapboxProvider implements GeoProvider {
  readonly id = "mapbox" as const;
  readonly name = "Mapbox";

  isConfigured() {
    return Boolean(process.env.MAPBOX_ACCESS_TOKEN?.trim());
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

export const mapboxProvider = new MapboxProvider();
