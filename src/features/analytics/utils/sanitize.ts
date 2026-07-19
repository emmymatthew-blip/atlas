import type { AnalyticsEventName, AnalyticsProperties } from "@/features/analytics/types/events";

const PII_KEYS = new Set([
  "email",
  "phone",
  "password",
  "name",
  "display_name",
  "whatsapp",
  "address",
]);

/**
 * Strip unnecessary personal data before analytics capture.
 */
export function sanitizeProperties(
  properties?: AnalyticsProperties,
): Record<string, string | number | boolean | null> {
  if (!properties) return {};
  const clean: Record<string, string | number | boolean | null> = {};
  for (const [key, value] of Object.entries(properties)) {
    if (PII_KEYS.has(key.toLowerCase())) continue;
    if (value === undefined) continue;
    clean[key] = value;
  }
  return clean;
}

export type TrackPayload = {
  event: AnalyticsEventName | string;
  properties?: AnalyticsProperties;
  distinctId?: string;
};
