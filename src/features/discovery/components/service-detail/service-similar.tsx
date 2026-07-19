"use client";

import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import { toDiscoveryCardData } from "@/features/feed/utils/map-discovery";
import { cn } from "@/lib/utils";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

export type SimilarServiceCard = Pick<
  DiscoveryWithRelations,
  | "id"
  | "title"
  | "type"
  | "pricingType"
  | "quoteEnabled"
  | "price"
  | "startingPrice"
  | "currency"
  | "whatsapp"
  | "description"
> & {
  media: Array<{
    id?: string;
    url: string;
    thumbnailUrl?: string | null;
    type?: "IMAGE" | "VIDEO";
  }>;
  category: { name: string; slug?: string } | null;
  business: {
    id?: string | null;
    name: string;
    verified?: boolean;
    whatsapp?: string | null;
    logoUrl?: string | null;
  } | null;
  location?: { city: string; country: string } | null;
};

type ServiceSimilarProps = {
  items: SimilarServiceCard[];
  onItemClick?: (id: string) => void;
  className?: string;
};

export function ServiceSimilar({
  items,
  onItemClick,
  className,
}: ServiceSimilarProps) {
  if (items.length === 0) return null;

  return (
    <section
      className={cn("space-y-3", className)}
      aria-labelledby="similar-services-heading"
    >
      <h2
        id="similar-services-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        You may also like
      </h2>
      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <DiscoveryCardFrame
            key={item.id}
            size="rail-sm"
            className="snap-start"
            discovery={toDiscoveryCardData({
              id: item.id,
              type: item.type,
              title: item.title,
              description: item.description ?? null,
              whatsapp: item.whatsapp ?? item.business?.whatsapp ?? null,
              price: item.price as never,
              currency: item.currency ?? "NGN",
              pricingType: item.pricingType,
              quoteEnabled: item.quoteEnabled,
              startingPrice: item.startingPrice as never,
              media: item.media.map((m, index) => ({
                id: m.id ?? `${item.id}-${index}`,
                url: m.url,
                thumbnailUrl: m.thumbnailUrl ?? null,
                type: m.type ?? "IMAGE",
              })),
              category: item.category
                ? {
                    name: item.category.name,
                    slug: item.category.slug ?? item.category.name,
                  }
                : null,
              location: item.location ?? null,
              place: null,
              business: item.business
                ? {
                    id: item.business.id,
                    name: item.business.name,
                    whatsapp: item.business.whatsapp ?? null,
                    verified: item.business.verified,
                    logoUrl: item.business.logoUrl,
                  }
                : null,
            })}
            onClick={() => onItemClick?.(item.id)}
          />
        ))}
      </div>
    </section>
  );
}
