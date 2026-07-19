"use client";

import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import { toDiscoveryCardData } from "@/features/feed/utils/map-discovery";
import { cn } from "@/lib/utils";

export type FeaturedServiceItem = {
  id: string;
  title: string;
  type: string;
  description?: string | null;
  whatsapp?: string | null;
  pricingType?: string | null;
  quoteEnabled?: boolean | null;
  price?: unknown;
  startingPrice?: unknown;
  currency?: string | null;
  media: Array<{
    id?: string;
    url: string;
    thumbnailUrl?: string | null;
    type?: "IMAGE" | "VIDEO";
  }>;
  category?: { name: string; slug?: string } | null;
  location?: { city: string; country: string } | null;
};

type BusinessFeaturedServicesProps = {
  services: FeaturedServiceItem[];
  businessId: string;
  businessName?: string;
  businessWhatsapp?: string | null;
  businessLogoUrl?: string | null;
  className?: string;
};

export function BusinessFeaturedServices({
  services,
  businessId,
  businessName,
  businessWhatsapp,
  businessLogoUrl,
  className,
}: BusinessFeaturedServicesProps) {
  if (services.length === 0) return null;

  return (
    <section
      className={cn("space-y-3", className)}
      aria-labelledby="featured-services-heading"
    >
      <h2
        id="featured-services-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        Featured services
      </h2>
      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden">
        {services.map((service) => (
          <DiscoveryCardFrame
            key={service.id}
            size="rail"
            className="snap-start"
            discovery={toDiscoveryCardData({
              id: service.id,
              type: service.type,
              title: service.title,
              description: service.description ?? null,
              whatsapp: service.whatsapp ?? businessWhatsapp ?? null,
              price: service.price as never,
              currency: service.currency ?? "NGN",
              pricingType: service.pricingType,
              quoteEnabled: service.quoteEnabled,
              startingPrice: service.startingPrice as never,
              media: service.media.map((m, index) => ({
                id: m.id ?? `${service.id}-${index}`,
                url: m.url,
                thumbnailUrl: m.thumbnailUrl ?? null,
                type: m.type ?? "IMAGE",
              })),
              category: service.category
                ? {
                    name: service.category.name,
                    slug: service.category.slug ?? service.category.name,
                  }
                : null,
              location: service.location ?? null,
              place: null,
              business: {
                id: businessId,
                name: businessName ?? "Business",
                whatsapp: businessWhatsapp ?? null,
                logoUrl: businessLogoUrl,
              },
            })}
          />
        ))}
      </div>
    </section>
  );
}
