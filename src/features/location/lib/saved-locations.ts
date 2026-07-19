import { readJson, writeJson } from "@/lib/offline/storage";
import type { AtlasLocationValue } from "@/features/location/types/geo";

const KEY = "atlas:geo:saved";

export type SavedLocationSlot = "home" | "work" | "favorite";

export type SavedLocation = AtlasLocationValue & {
  slot: SavedLocationSlot;
  labelOverride?: string | null;
  updatedAt: number;
};

const SLOT_META: Record<
  SavedLocationSlot,
  { title: string; emoji: string }
> = {
  home: { title: "Home", emoji: "🏠" },
  work: { title: "Work", emoji: "💼" },
  favorite: { title: "Favorite", emoji: "⭐" },
};

export function savedSlotMeta(slot: SavedLocationSlot) {
  return SLOT_META[slot];
}

export function listSavedLocations(): SavedLocation[] {
  const rows = readJson<SavedLocation[]>(KEY) ?? [];
  const order: SavedLocationSlot[] = ["home", "work", "favorite"];
  return order
    .map((slot) => rows.find((row) => row.slot === slot))
    .filter((row): row is SavedLocation => Boolean(row?.locationId));
}

export function getSavedLocation(slot: SavedLocationSlot) {
  return listSavedLocations().find((row) => row.slot === slot) ?? null;
}

export function setSavedLocation(
  slot: SavedLocationSlot,
  value: AtlasLocationValue | null,
) {
  const others = (readJson<SavedLocation[]>(KEY) ?? []).filter(
    (row) => row.slot !== slot,
  );
  if (!value?.locationId) {
    writeJson(KEY, others);
    return;
  }
  writeJson(KEY, [
    ...others,
    { ...value, slot, updatedAt: Date.now() },
  ]);
}

/** Future: multiple favorites beyond the single Favorite slot. */
export function listAllSavedPlaces(): SavedLocation[] {
  return listSavedLocations();
}
