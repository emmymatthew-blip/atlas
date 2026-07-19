import { readJson, writeJson } from "@/lib/offline/storage";
import type { AtlasLocationValue } from "@/features/location/types/geo";

const KEY = "atlas:geo:recent";
const MAX = 10;

export type RecentLocation = AtlasLocationValue & {
  selectedAt: number;
};

function dedupeKey(item: AtlasLocationValue) {
  return `${item.locationId}:${item.placeId ?? ""}`;
}

export function listRecentLocations(): RecentLocation[] {
  const rows = readJson<RecentLocation[]>(KEY) ?? [];
  return rows
    .filter((row) => row?.locationId)
    .sort((a, b) => b.selectedAt - a.selectedAt)
    .slice(0, MAX);
}

export function pushRecentLocation(value: AtlasLocationValue) {
  if (!value.locationId) return;
  const existing = listRecentLocations().filter(
    (row) => dedupeKey(row) !== dedupeKey(value),
  );
  const next: RecentLocation[] = [
    { ...value, selectedAt: Date.now() },
    ...existing,
  ].slice(0, MAX);
  writeJson(KEY, next);
}

export function clearRecentLocations() {
  writeJson(KEY, []);
}
