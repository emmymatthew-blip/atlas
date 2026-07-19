import { readJson, writeJson, removeKey } from "@/lib/offline/storage";

const KEY = "atlas:geo:city-context";

export type CityContext = {
  locationId: string | null;
  country: string | null;
  countryCode: string | null;
  region: string | null;
  city: string | null;
  district: string | null;
  timezone: string | null;
  currencyCode: string | null;
  latitude: number | null;
  longitude: number | null;
  label: string | null;
  detectedAt: number;
};

export function getCityContext(): CityContext | null {
  return readJson<CityContext>(KEY);
}

export function setCityContext(context: CityContext) {
  writeJson(KEY, context);
}

export function clearCityContext() {
  removeKey(KEY);
}
