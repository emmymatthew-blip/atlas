import {
  boundsCenter,
  type SearchThisAreaRequest,
  type UseThisAreaRequest,
} from "@/features/location/lib/map-area";
import { autocompleteGeo } from "./autocomplete";
import { reverseGeocodeGeo } from "./reverse";

/** Future map mode: search within current map bounds. */
export async function searchThisArea(input: SearchThisAreaRequest) {
  const center = input.center ?? boundsCenter(input.bounds);
  return autocompleteGeo({
    query: input.query?.trim() || "popular places",
    latitude: center.lat,
    longitude: center.lng,
  });
}

/** Future map mode: resolve the visible map area to an Atlas Location. */
export async function useThisArea(input: UseThisAreaRequest) {
  const selection = await reverseGeocodeGeo({
    latitude: input.center.lat,
    longitude: input.center.lng,
  });
  return {
    selection,
    bounds: input.bounds,
    center: input.center,
  };
}
