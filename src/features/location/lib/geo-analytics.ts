"use client";

import { trackClientEvent } from "@/features/analytics";

type GeoAnalyticsEvent =
  | "geo_current_location_used"
  | "geo_manual_search"
  | "geo_recent_selected"
  | "geo_saved_selected"
  | "geo_autocomplete_clicked"
  | "geo_permission_denied"
  | "geo_permission_granted"
  | "geo_nearby_search"
  | "geo_empty_results"
  | "geo_offline_mode";

export function trackGeoEvent(
  event: GeoAnalyticsEvent,
  properties?: Record<string, string | number | boolean | null | undefined>,
) {
  trackClientEvent({
    event,
    properties: {
      source: "atlas_location_picker",
      ...properties,
    },
  });
}
