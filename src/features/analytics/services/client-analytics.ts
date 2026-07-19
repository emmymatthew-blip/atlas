"use client";

import posthog from "posthog-js";
import { sanitizeProperties, type TrackPayload } from "@/features/analytics/utils/sanitize";

let initialized = false;

export function initPostHog() {
  if (typeof window === "undefined" || initialized) return;

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";
  if (!key) return;

  posthog.init(key, {
    api_host: host,
    person_profiles: "identified_only",
    capture_pageview: true,
    capture_pageleave: true,
    persistence: "localStorage+cookie",
  });
  initialized = true;
}

/** Capture to PostHog only — used by AnalyticsProvider to avoid event loops. */
export function captureClientEvent(payload: TrackPayload) {
  const properties = sanitizeProperties(payload.properties);

  if (initialized && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    posthog.capture(payload.event, properties);
  } else if (process.env.NODE_ENV === "development") {
    console.info("[atlas:analytics:client]", payload.event, properties);
  }
}

/**
 * Track a product event to PostHog (when configured).
 * Legacy call sites that emit `atlas:analytics` are bridged by AnalyticsProvider.
 */
export function trackClientEvent(payload: TrackPayload) {
  captureClientEvent(payload);
}

export function identifyClientUser(input: {
  distinctId: string;
  traits?: Record<string, string | number | boolean | null>;
}) {
  if (!initialized) return;
  posthog.identify(input.distinctId, sanitizeProperties(input.traits));
}

export function resetClientAnalytics() {
  if (!initialized) return;
  posthog.reset();
}
