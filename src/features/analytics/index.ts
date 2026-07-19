/**
 * Client-safe analytics surface.
 * Server-only: `@/features/analytics/services/server-analytics`
 * Metrics: `@/features/analytics/services/metrics-service`
 */
export type {
  AnalyticsEventName,
  AnalyticsProperties,
  PlatformMetrics,
} from "./types/events";
export {
  trackClientEvent,
  captureClientEvent,
  identifyClientUser,
  resetClientAnalytics,
  initPostHog,
} from "./services/client-analytics";
export { AnalyticsProvider } from "./components/analytics-provider";
export { sanitizeProperties } from "./utils/sanitize";
