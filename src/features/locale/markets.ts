/**
 * Launch + expansion markets for Atlas globalization.
 * Country → City → Area → Place hierarchy stays on Location/Place models.
 */

export type MarketConfig = {
  countryCode: string;
  country: string;
  currency: string;
  language: string;
  timezone: string;
  cities: string[];
};

export const SUPPORTED_MARKETS: MarketConfig[] = [
  {
    countryCode: "NG",
    country: "Nigeria",
    currency: "NGN",
    language: "en",
    timezone: "Africa/Lagos",
    cities: ["Abuja", "Lagos", "Port Harcourt"],
  },
  {
    countryCode: "GB",
    country: "United Kingdom",
    currency: "GBP",
    language: "en",
    timezone: "Europe/London",
    cities: ["London", "Manchester", "Birmingham"],
  },
  {
    countryCode: "US",
    country: "United States",
    currency: "USD",
    language: "en",
    timezone: "America/New_York",
    cities: ["New York", "Los Angeles", "Houston"],
  },
  {
    countryCode: "CA",
    country: "Canada",
    currency: "CAD",
    language: "en",
    timezone: "America/Toronto",
    cities: ["Toronto", "Vancouver", "Montreal"],
  },
  {
    countryCode: "AU",
    country: "Australia",
    currency: "AUD",
    language: "en",
    timezone: "Australia/Sydney",
    cities: ["Sydney", "Melbourne", "Brisbane"],
  },
];

export const DEFAULT_MARKET = SUPPORTED_MARKETS[0]!;

export function marketByCountryCode(code?: string | null) {
  if (!code) return DEFAULT_MARKET;
  return (
    SUPPORTED_MARKETS.find(
      (market) => market.countryCode === code.toUpperCase(),
    ) ?? DEFAULT_MARKET
  );
}

export function defaultCurrencyForCountry(code?: string | null) {
  return marketByCountryCode(code).currency;
}
