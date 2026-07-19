import type { LocationSuggestion } from "@/features/location/types/geo";

export function suggestionIconKind(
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
