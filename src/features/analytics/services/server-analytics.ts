import { PostHog } from "posthog-node";
import { sanitizeProperties, type TrackPayload } from "@/features/analytics/utils/sanitize";

let client: PostHog | null = null;

function getServerPostHog() {
  const key = process.env.POSTHOG_API_KEY ?? process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host =
    process.env.POSTHOG_HOST ??
    process.env.NEXT_PUBLIC_POSTHOG_HOST ??
    "https://us.i.posthog.com";

  if (!key) return null;
  if (!client) {
    client = new PostHog(key, {
      host,
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return client;
}

/**
 * Server-side event capture. No-ops when PostHog is not configured.
 */
export async function trackServerEvent(payload: TrackPayload) {
  const properties = sanitizeProperties(payload.properties);
  const ph = getServerPostHog();

  if (ph) {
    ph.capture({
      distinctId: payload.distinctId ?? "anonymous",
      event: payload.event,
      properties: {
        ...properties,
        $lib: "atlas-server",
      },
    });
    await ph.flush();
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[atlas:analytics:server]", payload.event, properties);
  }
}

export async function identifyServerUser(input: {
  distinctId: string;
  traits?: Record<string, string | number | boolean | null>;
}) {
  const ph = getServerPostHog();
  if (!ph) return;
  ph.identify({
    distinctId: input.distinctId,
    properties: sanitizeProperties(input.traits),
  });
  await ph.flush();
}
