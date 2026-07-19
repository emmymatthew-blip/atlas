import type {
  GeoProvider,
  GeoProviderCapabilities,
  ProviderPlaceDetails,
  ProviderPrediction,
} from "./types";

/**
 * Future HERE Maps provider.
 */
export class HEREProvider implements GeoProvider {
  readonly id = "here" as const;
  readonly name = "HERE";

  isConfigured() {
    return Boolean(process.env.HERE_API_KEY?.trim());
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

export const hereProvider = new HEREProvider();
