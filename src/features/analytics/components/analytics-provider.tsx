"use client";

import { useEffect } from "react";
import {
  captureClientEvent,
  initPostHog,
} from "@/features/analytics/services/client-analytics";

const EVENT_ALIASES: Record<string, string> = {
  saved_discovery: "discovery_saved",
  removed_saved_discovery: "discovery_unsaved",
  shared_discovery: "discovery_shared",
};

/**
 * Initializes PostHog and bridges legacy atlas:analytics CustomEvents.
 */
export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initPostHog();

    function onAtlasEvent(event: Event) {
      const detail = (event as CustomEvent).detail as {
        event?: string;
        properties?: Record<string, unknown>;
        discoveryId?: string;
        targetId?: string;
        targetType?: string;
        query?: string;
        resultCount?: number;
      };
      if (!detail?.event) return;

      const normalized =
        EVENT_ALIASES[detail.event] ?? detail.event;

      // Avoid re-entry: capture only (do not re-dispatch CustomEvent).
      captureClientEvent({
        event: normalized,
        properties: {
          discovery_id: detail.discoveryId ?? detail.targetId,
          target_type: detail.targetType,
          query_length: detail.query?.length,
          result_count: detail.resultCount,
          ...(detail.properties as Record<
            string,
            string | number | boolean | null
          >),
        },
      });
    }

    window.addEventListener("atlas:analytics", onAtlasEvent);
    return () => window.removeEventListener("atlas:analytics", onAtlasEvent);
  }, []);

  return children;
}
