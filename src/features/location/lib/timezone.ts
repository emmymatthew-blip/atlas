/**
 * Timezone resolution pipeline for Atlas geo.
 *
 * Read priority: provider → stored Atlas → country fallback.
 * Persist rule: never overwrite a valid stored timezone.
 */

import { timezoneForCountry } from "@/features/location/lib/country-utils";

export function resolveTimezone(input: {
  providerTimezone?: string | null;
  storedTimezone?: string | null;
  countryCode?: string | null;
}): string | null {
  return (
    input.providerTimezone ??
    input.storedTimezone ??
    timezoneForCountry(input.countryCode) ??
    null
  );
}

/** Value to write on create/update without clobbering a valid stored TZ. */
export function timezoneForPersist(input: {
  providerTimezone?: string | null;
  storedTimezone?: string | null;
  countryCode?: string | null;
}): string | null {
  if (input.storedTimezone) return input.storedTimezone;
  return (
    input.providerTimezone ?? timezoneForCountry(input.countryCode) ?? null
  );
}
