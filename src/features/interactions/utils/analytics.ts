import type { EngagementAnalyticsEvent } from "@/features/interactions/types";

export function trackEngagementAnalytics(input: {
  event: EngagementAnalyticsEvent;
  targetType?: string;
  targetId?: string;
  collectionId?: string;
  notificationId?: string;
}) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("atlas:analytics", {
        detail: { ...input, timestamp: new Date().toISOString() },
      }),
    );
  }
  if (process.env.NODE_ENV === "development") {
    console.info("[atlas:engagement]", input);
  }
}
