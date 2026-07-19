import type { FeedAnalyticsEvent } from "@/features/feed/types/feed";

type AnalyticsPayload = {
  event: FeedAnalyticsEvent;
  discoveryId?: string;
  metadata?: Record<string, unknown>;
};

/**
 * Lightweight analytics foundation.
 * Swap for PostHog / custom warehouse later without changing call sites.
 */
export function trackAnalytics(payload: AnalyticsPayload) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("atlas:analytics", {
        detail: {
          ...payload,
          timestamp: new Date().toISOString(),
        },
      }),
    );
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[atlas:analytics]", payload);
  }
}

export async function postFeedInteraction(
  discoveryId: string,
  type:
    | "VIEW"
    | "PRODUCT_VIEW"
    | "EVENT_VIEW"
    | "JOB_VIEW"
    | "PROPERTY_VIEW"
    | "SAVE"
    | "SHARE"
    | "WHATSAPP_CONTACT"
    | "CLICK",
) {
  try {
    const response = await fetch(
      `/api/v1/discoveries/${discoveryId}/interactions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      },
    );
    return response.json();
  } catch {
    return {
      success: false,
      error: { message: "Network error", code: "NETWORK_ERROR" },
    };
  }
}

