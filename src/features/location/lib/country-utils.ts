/**
 * Country-derived currency / timezone fallbacks.
 * Prefer provider + stored Atlas values over these hints.
 */

export function currencyForCountry(code: string | null | undefined) {
  if (!code) return null;
  const map: Record<string, string> = {
    NG: "NGN",
    GH: "GHS",
    KE: "KES",
    ZA: "ZAR",
    US: "USD",
    GB: "GBP",
  };
  return map[code.toUpperCase()] ?? null;
}

/** Rough IANA timezone hint from country — last-resort only. */
export function timezoneForCountry(code: string | null | undefined) {
  if (!code) return null;
  const map: Record<string, string> = {
    NG: "Africa/Lagos",
    GH: "Africa/Accra",
    KE: "Africa/Nairobi",
    ZA: "Africa/Johannesburg",
    US: "America/New_York",
    GB: "Europe/London",
  };
  return map[code.toUpperCase()] ?? null;
}
