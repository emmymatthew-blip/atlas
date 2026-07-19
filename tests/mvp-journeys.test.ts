import { describe, expect, it } from "vitest";
import { sanitizeProperties } from "@/features/analytics/utils/sanitize";
import { DiscoveryCreateSchema } from "@/features/discovery/schemas";
import { signUpSchema, signInSchema } from "@/features/auth/schemas";
import { searchQuerySchema } from "@/features/search/schemas";
import { BusinessCreateSchema } from "@/features/business/schemas";
import { understandQuery } from "@/features/ai/utils/query-understanding";

describe("analytics sanitize", () => {
  it("strips PII keys before tracking", () => {
    const clean = sanitizeProperties({
      discovery_id: "abc",
      email: "user@example.com",
      phone: "+2348000000000",
      whatsapp: "+2348000000000",
      result_count: 3,
    });
    expect(clean).toEqual({
      discovery_id: "abc",
      result_count: 3,
    });
  });
});

describe("user journey schemas", () => {
  it("validates register → login payloads", () => {
    expect(() =>
      signUpSchema.parse({
        email: "explorer@atlas.test",
        password: "secure-password-1",
      }),
    ).not.toThrow();
    expect(() =>
      signInSchema.parse({
        email: "explorer@atlas.test",
        password: "secure-password-1",
      }),
    ).not.toThrow();
  });

  it("validates search and natural language discovery queries", () => {
    const search = searchQuerySchema.parse({
      q: "jollof near me",
      limit: 12,
    });
    expect(search.q).toBe("jollof near me");
    expect(understandQuery("I need somewhere fun this weekend.").intent).toBe(
      "entertainment",
    );
  });
});

describe("business journey schemas", () => {
  it("validates create business payload", () => {
    const business = BusinessCreateSchema.parse({
      name: "Wuse Kitchen",
      description: "Local Abuja food discovery partner",
      categoryId: "11111111-1111-4111-8111-111111111111",
      locationId: "22222222-2222-4222-8222-222222222222",
      whatsapp: "+2348012345678",
    });
    expect(business.name).toBe("Wuse Kitchen");
  });

  it("validates publish discovery payload", () => {
    const discovery = DiscoveryCreateSchema.parse({
      type: "PRODUCT",
      title: "Weekend jollof plate",
      description: "Fresh for Friday night",
      whatsapp: "+2348012345678",
      price: 3500,
      currency: "NGN",
      media: [
        {
          url: "https://example.com/jollof.jpg",
          type: "IMAGE",
        },
      ],
      status: "PUBLISHED",
      visibility: "PUBLIC",
    });
    expect(discovery.title).toContain("jollof");
  });
});

describe("mobile + globalization foundations", () => {
  it("exposes supported expansion markets", async () => {
    const { SUPPORTED_MARKETS, marketByCountryCode, defaultCurrencyForCountry } =
      await import("@/features/locale");
    expect(SUPPORTED_MARKETS.map((m) => m.countryCode)).toEqual(
      expect.arrayContaining(["NG", "GB", "US", "CA", "AU"]),
    );
    expect(marketByCountryCode("gb").timezone).toBe("Europe/London");
    expect(defaultCurrencyForCountry("US")).toBe("USD");
  });

  it("caches feed and recent searches offline", async () => {
    const storage = new Map<string, string>();
    const original = globalThis.localStorage;
    // @ts-expect-error test stub
    globalThis.localStorage = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    };
    const { cacheFeedDiscoveries, readCachedFeed, cacheRecentSearch, readCachedRecentSearches } =
      await import("@/lib/offline/cache");
    cacheFeedDiscoveries([{ id: "d1" }, { id: "d2" }]);
    expect(readCachedFeed()?.items).toHaveLength(2);
    cacheRecentSearch("software jobs");
    expect(readCachedRecentSearches()[0]).toBe("software jobs");
    // @ts-expect-error restore
    globalThis.localStorage = original;
  });

  it("picks thumbnails on slow connections", async () => {
    const { pickMediaUrl } = await import("@/features/mobile");
    expect(
      pickMediaUrl({
        url: "https://cdn.example/full.webp",
        thumbnailUrl: "https://cdn.example/thumb.webp",
        hint: "slow",
      }),
    ).toBe("https://cdn.example/thumb.webp");
  });
});

describe("high-value category schemas", () => {
  it("validates job and property create payloads", async () => {
    const { JobCreateSchema } = await import("@/features/jobs/schemas");
    const { PropertyCreateSchema } = await import(
      "@/features/properties/schemas"
    );

    const job = JobCreateSchema.parse({
      title: "Software developer needed",
      description: "Build discovery features for Atlas in Abuja.",
      company: "Atlas Labs",
      locationId: "22222222-2222-4222-8222-222222222222",
      employmentType: "FULL_TIME",
      experienceLevel: "MID",
      salaryMin: 400000,
      salaryMax: 800000,
      requirements: "TypeScript, React, Prisma",
      whatsapp: "+2348012345678",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      media: [],
    });
    expect(job.title).toContain("Software");

    const property = PropertyCreateSchema.parse({
      title: "New apartment available",
      description: "Bright 2 bedroom flat in Wuse 2 with prepaid meter.",
      propertyType: "APARTMENT",
      listingType: "FOR_RENT",
      price: 2500000,
      currency: "NGN",
      bedrooms: 2,
      bathrooms: 2,
      features: "Parking, gated estate",
      locationId: "22222222-2222-4222-8222-222222222222",
      whatsapp: "+2348012345678",
      media: [
        {
          url: "https://example.com/apt.jpg",
          type: "IMAGE",
        },
      ],
    });
    expect(property.propertyType).toBe("APARTMENT");
  });

  it("understands jobs and property search intents", () => {
    expect(understandQuery("software jobs in Abuja").intent).toBe("jobs");
    expect(understandQuery("2 bedroom apartment for rent").intent).toBe(
      "property",
    );
  });
});
