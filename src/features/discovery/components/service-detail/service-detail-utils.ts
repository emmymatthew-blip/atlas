import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import {
  formatPrice,
  formatServicePricing,
  isQuoteReadyService,
} from "@/lib/format";

export type ServiceMediaItem = {
  id: string;
  url: string;
  thumbnailUrl?: string | null;
  type: "IMAGE" | "VIDEO";
  alt: string;
};

export function getServiceLocationLabel(
  discovery: DiscoveryWithRelations,
): string | null {
  if (discovery.place?.name) return discovery.place.name;
  if (discovery.location) {
    return `${discovery.location.city}, ${discovery.location.country}`;
  }
  return null;
}

export function getServiceProvider(discovery: DiscoveryWithRelations) {
  const name =
    discovery.business?.name ||
    discovery.creator?.profile?.displayName ||
    discovery.creator?.username ||
    "Atlas provider";

  const href = discovery.business?.slug
    ? `/business/${discovery.business.slug}`
    : discovery.creator?.username
      ? `/creator/${discovery.creator.username}`
      : null;

  const avatarUrl =
    discovery.business?.logoUrl || discovery.creator?.avatarUrl || null;

  const verified = Boolean(discovery.business?.verified);
  const joinedAt =
    discovery.business?.createdAt ?? discovery.creator?.createdAt ?? null;

  return {
    name,
    href,
    avatarUrl,
    verified,
    joinedAt,
    businessId: discovery.business?.id ?? null,
    responseRate: discovery.business?.responseRate ?? null,
  };
}

export function getServiceMedia(
  discovery: DiscoveryWithRelations,
): ServiceMediaItem[] {
  return discovery.media
    .filter((item) => item.type === "IMAGE" || item.type === "VIDEO")
    .map((item) => ({
      id: item.id,
      url: item.url,
      thumbnailUrl: item.thumbnailUrl,
      type: item.type as "IMAGE" | "VIDEO",
      alt: discovery.title,
    }));
}

export function parseServiceHighlights(features: string | null | undefined) {
  if (!features?.trim()) return [];
  return features
    .split(/[\n,•·|]+/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2)
    .slice(0, 8);
}

export function getResponseExpectation(input: {
  quoteReady: boolean;
  responseRate?: number | null;
}): string {
  if (input.responseRate != null && input.responseRate >= 0.75) {
    return "Usually replies within 2 hours";
  }
  if (input.responseRate != null && input.responseRate >= 0.4) {
    return "Usually replies within a day";
  }
  if (input.quoteReady) {
    return "Typically replies within 24–48 hours";
  }
  return "Responds through Atlas messaging";
}

export type ServicePricingPresentation = {
  mode: "FIXED_PRICE" | "STARTING_FROM" | "REQUEST_QUOTE" | "UNKNOWN";
  headline: string;
  body: string;
};

export function getServicePricingPresentation(
  discovery: DiscoveryWithRelations,
): ServicePricingPresentation {
  if (discovery.pricingType === "FIXED_PRICE") {
    const formatted = formatServicePricing({
      pricingType: discovery.pricingType,
      price: discovery.price,
      startingPrice: discovery.startingPrice,
      currency: discovery.currency,
    });
    return {
      mode: "FIXED_PRICE",
      headline: formatted ?? "Fixed price",
      body: "Fixed rate for the scope described in this service.",
    };
  }

  if (discovery.pricingType === "STARTING_FROM") {
    const formatted = formatPrice(
      discovery.startingPrice,
      discovery.currency ?? "NGN",
    );
    return {
      mode: "STARTING_FROM",
      headline: formatted ? `From ${formatted}` : "Starting price on request",
      body: "Final pricing depends on your scope, timeline, and deliverables.",
    };
  }

  if (
    discovery.pricingType === "REQUEST_QUOTE" ||
    discovery.quoteEnabled ||
    isQuoteReadyService(discovery)
  ) {
    return {
      mode: "REQUEST_QUOTE",
      headline: "Custom Quote",
      body: "Every project is unique. Share your requirements and receive a professional proposal tailored to your project.",
    };
  }

  return {
    mode: "UNKNOWN",
    headline: "Price on request",
    body: "Contact the provider for current pricing.",
  };
}

export function formatJoinedLabel(date: Date | string | null | undefined) {
  if (!date) return null;
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return null;
  return value.toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}
