import type { LocationSuggestion } from "@/features/location/types/geo";
import { haversineKm } from "@/features/location/utils/geo";

export function withDistances(
  suggestions: LocationSuggestion[],
  origin?: { lat: number; lng: number } | null,
): LocationSuggestion[] {
  if (!origin) return suggestions;
  return suggestions
    .map((row) => {
      if (row.latitude == null || row.longitude == null) return row;
      const distanceKm = haversineKm(
        origin.lat,
        origin.lng,
        row.latitude,
        row.longitude,
      );
      return { ...row, distanceKm };
    })
    .sort((a, b) => {
      if (a.distanceKm == null && b.distanceKm == null) return 0;
      if (a.distanceKm == null) return 1;
      if (b.distanceKm == null) return -1;
      return a.distanceKm - b.distanceKm;
    });
}

export function formatDistanceKm(km: number | null | undefined) {
  if (km == null || !Number.isFinite(km)) return null;
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}
