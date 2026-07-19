import type { SearchAnalyticsEvent } from "@/features/search/types/search";

export function trackSearchAnalytics(input: {
  event: SearchAnalyticsEvent;
  query?: string;
  resultCount?: number;
  discoveryId?: string;
}) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("atlas:analytics", {
        detail: {
          ...input,
          timestamp: new Date().toISOString(),
        },
      }),
    );
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[atlas:search]", input);
  }
}
