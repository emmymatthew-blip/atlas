import type { DiscoveryCardData } from "@/features/discovery/types/discovery";
import type { RankedDiscovery } from "@/features/feed/types/feed";

export function toDiscoveryCardData(
  discovery: RankedDiscovery | {
    id: string;
    type: string;
    title: string;
    description: string | null;
    whatsapp: string | null;
    price: { toString(): string } | string | number | null;
    currency: string | null;
    pricingType?: string | null;
    quoteEnabled?: boolean | null;
    startingPrice?: { toString(): string } | string | number | null;
    media: Array<{
      id: string;
      url: string;
      thumbnailUrl: string | null;
      type: "IMAGE" | "VIDEO";
    }>;
    category: { name: string; slug: string } | null;
    location: { city: string; country: string } | null;
    place: { name: string } | null;
    business: {
      id?: string | null;
      name: string;
      slug?: string | null;
      whatsapp: string | null;
      verified?: boolean;
      logoUrl?: string | null;
    } | null;
    creator?: {
      username: string | null;
      avatarUrl: string | null;
      profile: { displayName: string | null } | null;
    } | null;
  },
): DiscoveryCardData {
  return {
    id: discovery.id,
    type: discovery.type,
    title: discovery.title,
    description: discovery.description,
    whatsapp: discovery.whatsapp,
    price:
      discovery.price == null
        ? null
        : typeof discovery.price === "string" || typeof discovery.price === "number"
          ? discovery.price
          : discovery.price.toString(),
    currency: discovery.currency,
    pricingType:
      "pricingType" in discovery ? (discovery.pricingType ?? null) : null,
    quoteEnabled:
      "quoteEnabled" in discovery ? (discovery.quoteEnabled ?? false) : false,
    startingPrice:
      "startingPrice" in discovery && discovery.startingPrice != null
        ? typeof discovery.startingPrice === "string" ||
          typeof discovery.startingPrice === "number"
          ? discovery.startingPrice
          : discovery.startingPrice.toString()
        : null,
    media: discovery.media.map((item) => ({
      id: item.id,
      url: item.url,
      thumbnailUrl: item.thumbnailUrl,
      type: item.type,
    })),
    category: discovery.category
      ? { name: discovery.category.name, slug: discovery.category.slug }
      : null,
    location: discovery.location
      ? {
          city: discovery.location.city,
          country: discovery.location.country,
        }
      : null,
    place: discovery.place ? { name: discovery.place.name } : null,
    business: discovery.business
      ? {
          id: "id" in discovery.business ? discovery.business.id : null,
          name: discovery.business.name,
          slug: "slug" in discovery.business ? discovery.business.slug : null,
          whatsapp: discovery.business.whatsapp,
          verified: discovery.business.verified,
          logoUrl:
            "logoUrl" in discovery.business
              ? discovery.business.logoUrl
              : null,
        }
      : null,
    creator: discovery.creator
      ? {
          displayName: discovery.creator.profile?.displayName ?? null,
          username: discovery.creator.username,
          avatarUrl: discovery.creator.avatarUrl,
        }
      : null,
  };
}
