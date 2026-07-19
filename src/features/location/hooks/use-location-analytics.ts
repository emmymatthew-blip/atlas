"use client";

import { useCallback } from "react";
import { trackGeoEvent } from "@/features/location/lib/geo-analytics";

type GeoEventProps = Record<string, string | number | boolean | null | undefined>;

type GeoAnalyticsEvent = Parameters<typeof trackGeoEvent>[0];

export function useLocationAnalytics() {
  const track = useCallback(
    (event: GeoAnalyticsEvent, props?: GeoEventProps) => {
      trackGeoEvent(event, props);
    },
    [],
  );

  return { trackGeoEvent: track };
}
