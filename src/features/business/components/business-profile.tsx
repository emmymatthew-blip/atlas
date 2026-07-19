"use client";

import { useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import type { BusinessPublicProfile } from "@/features/business/types";
import {
  buildWhatsAppBusinessUrl,
  formatOpeningHours,
} from "@/features/business/utils";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { BusinessHero } from "./business-profile/business-hero";
import { BusinessStats, type BusinessStatItem } from "./business-profile/business-stats";
import { BusinessAbout } from "./business-profile/business-about";
import { BusinessQuickActions } from "./business-profile/business-quick-actions";
import { BusinessFeaturedServices } from "./business-profile/business-featured-services";
import { BusinessDiscoveryFeed } from "./business-profile/business-discovery-feed";
import { BusinessTrust, type BusinessTrustItem } from "./business-profile/business-trust";
import {
  BusinessContact,
  type BusinessContactField,
} from "./business-profile/business-contact";
import type { SimilarBusinessCard } from "./business-profile/business-similar";
import { StickyContactBar } from "@/features/discovery/components/sticky-contact-bar";

const BusinessSimilar = dynamic(
  () =>
    import("./business-profile/business-similar").then((m) => m.BusinessSimilar),
  {
    ssr: false,
    loading: () => (
      <div className="h-40 animate-pulse rounded-2xl bg-muted/50" aria-hidden />
    ),
  },
);

const BusinessReviewsFoundation = dynamic(
  () =>
    import("./business-profile/business-reviews").then(
      (m) => m.BusinessReviewsFoundation,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-36 animate-pulse rounded-2xl bg-muted/50" aria-hidden />
    ),
  },
);

type BusinessProfileProps = {
  business: BusinessPublicProfile;
  similar?: SimilarBusinessCard[];
};

function buildTagline(business: BusinessPublicProfile) {
  const description = business.description?.trim();
  if (description) {
    const first = description.split(/[\n.!?]/)[0]?.trim();
    if (first && first.length >= 12 && first.length <= 120) return first;
    if (first && first.length > 120) return `${first.slice(0, 117).trimEnd()}…`;
  }
  const category = business.category?.name;
  const place = business.place?.name;
  const city = business.location
    ? `${business.location.city}, ${business.location.country}`
    : null;
  const area = place || city;
  if (category && area) return `${category} in ${area}`;
  if (category) return category;
  return null;
}

function responseExpectation(responseRate: number | null | undefined) {
  if (responseRate != null && responseRate >= 0.75) {
    return "Usually replies within a few hours";
  }
  if (responseRate != null && responseRate >= 0.4) {
    return "Typically replies within a day";
  }
  return "Responds through Atlas messaging and WhatsApp";
}

export function BusinessProfile({
  business,
  similar = [],
}: BusinessProfileProps) {
  const locationLabel = business.place?.name
    ? business.place.name
    : business.location
      ? `${business.location.city}, ${business.location.country}`
      : null;

  const tagline = buildTagline(business);
  const hours = formatOpeningHours(
    (business.openingHours as Record<string, string> | null) ?? null,
  );

  const whatsappUrl = business.whatsapp
    ? buildWhatsAppBusinessUrl(business.whatsapp, business.name)
    : null;
  const phoneUrl = business.phone
    ? `tel:${business.phone.replace(/[^\d+]/g, "")}`
    : null;

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `${siteConfig.url}/business/${business.slug}`;

  const sharePayload = {
    url: shareUrl,
    title: business.name,
    text: business.description ?? business.name,
  };

  const specialties = useMemo(() => {
    const names = new Set<string>();
    if (business.category?.name) names.add(business.category.name);
    for (const d of business.discoveries ?? []) {
      if (d.category?.name) names.add(d.category.name);
    }
    return Array.from(names).slice(0, 8);
  }, [business.category?.name, business.discoveries]);

  const featuredServices = useMemo(
    () =>
      (business.featuredServices ??
        (business.discoveries ?? []).filter((d) => d.type === "SERVICE"))
        .slice(0, 8)
        .map((d) => ({
          id: d.id,
          title: d.title,
          type: d.type,
          description:
            "description" in d && typeof d.description === "string"
              ? d.description
              : null,
          whatsapp:
            "whatsapp" in d && typeof d.whatsapp === "string"
              ? d.whatsapp
              : null,
          pricingType: d.pricingType,
          quoteEnabled: d.quoteEnabled,
          price: d.price,
          startingPrice: d.startingPrice,
          currency: d.currency,
          media: d.media,
          category:
            "category" in d &&
            d.category &&
            typeof d.category === "object" &&
            "name" in d.category
              ? {
                  name: String(d.category.name),
                  slug:
                    "slug" in d.category && d.category.slug
                      ? String(d.category.slug)
                      : String(d.category.name),
                }
              : null,
          location:
            "location" in d &&
            d.location &&
            typeof d.location === "object" &&
            "city" in d.location &&
            "country" in d.location
              ? {
                  city: String(d.location.city),
                  country: String(d.location.country),
                }
              : null,
        })),
    [business.discoveries, business.featuredServices],
  );

  const hasQuoteSupport = useMemo(
    () =>
      (business.featuredServices ?? business.discoveries ?? []).some(
        (d) =>
          d.type === "SERVICE" &&
          (d.quoteEnabled || d.pricingType === "REQUEST_QUOTE"),
      ),
    [business.discoveries, business.featuredServices],
  );

  const stats = useMemo(() => {
    const items: BusinessStatItem[] = [];
    if (business.stats.discoveryCount > 0) {
      items.push({
        key: "discoveries",
        label: "Discoveries",
        value: String(business.stats.discoveryCount),
      });
    }
    if (business.stats.followerCount > 0) {
      items.push({
        key: "followers",
        label: "Followers",
        value: String(business.stats.followerCount),
      });
    }
    if (business.stats.categoryCount > 0) {
      items.push({
        key: "categories",
        label: "Categories",
        value: String(business.stats.categoryCount),
      });
    }
    if (business.stats.yearsOnAtlas != null && business.stats.yearsOnAtlas > 0) {
      items.push({
        key: "years",
        label: business.stats.yearsOnAtlas === 1 ? "Year on Atlas" : "Years on Atlas",
        value: String(business.stats.yearsOnAtlas),
      });
    } else if (
      business.stats.monthsOnAtlas != null &&
      business.stats.monthsOnAtlas > 0
    ) {
      items.push({
        key: "months",
        label: "Months on Atlas",
        value: String(business.stats.monthsOnAtlas),
      });
    }
    return items;
  }, [business.stats]);

  const trustItems = useMemo(() => {
    const items: BusinessTrustItem[] = [];
    if (business.trust.verified) {
      items.push({
        id: "verified",
        icon: "verified",
        title: "Verified Business",
        body: "Identity and business details have been reviewed on Atlas.",
      });
    }
    if (locationLabel) {
      items.push({
        id: "location",
        icon: "location",
        title: "Local presence",
        body: locationLabel,
      });
    }
    if (business.website) {
      items.push({
        id: "website",
        icon: "website",
        title: "Website",
        body: "Official web presence linked from this profile.",
      });
    }
    if (business.whatsapp) {
      items.push({
        id: "whatsapp",
        icon: "whatsapp",
        title: "WhatsApp contact",
        body: "Message the business directly from Atlas.",
      });
    }
    items.push({
      id: "response",
      icon: "response",
      title: "Response expectation",
      body: responseExpectation(business.responseRate),
    });
    if (hasQuoteSupport) {
      items.push({
        id: "quote",
        icon: "quote",
        title: "Atlas Quote support",
        body: "Request professional proposals on featured services.",
      });
    }
    return items;
  }, [
    business.responseRate,
    business.trust.verified,
    business.website,
    business.whatsapp,
    hasQuoteSupport,
    locationLabel,
  ]);

  const contactFields = useMemo(() => {
    const fields: BusinessContactField[] = [];
    if (business.phone) {
      fields.push({
        id: "phone",
        kind: "phone",
        label: "Phone",
        value: business.phone,
        href: phoneUrl,
      });
    }
    if (business.whatsapp && whatsappUrl) {
      fields.push({
        id: "whatsapp",
        kind: "whatsapp",
        label: "WhatsApp",
        value: "Message on WhatsApp",
        href: whatsappUrl,
      });
    }
    if (business.website) {
      fields.push({
        id: "website",
        kind: "website",
        label: "Website",
        value: business.website.replace(/^https?:\/\//i, ""),
        href: business.website,
      });
    }
    if (locationLabel) {
      fields.push({
        id: "address",
        kind: "address",
        label: "Location",
        value: locationLabel,
      });
    }
    if (hours.length > 0) {
      const today = hours[0];
      fields.push({
        id: "hours",
        kind: "hours",
        label: "Opening hours",
        value: hours.map((h) => `${h.day}: ${h.value}`).join(" · "),
      });
      void today;
    }
    return fields;
  }, [business.phone, business.website, business.whatsapp, hours, locationLabel, phoneUrl, whatsappUrl]);

  useEffect(() => {
    void fetch(`/api/v1/businesses/${business.id}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "PROFILE_VIEW" }),
    }).catch(() => undefined);
  }, [business.id]);

  function track(type: "WHATSAPP_CLICK" | "WEBSITE_CLICK" | "PHONE_CLICK") {
    void fetch(`/api/v1/businesses/${business.id}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    }).catch(() => undefined);
  }

  const hasSticky = Boolean(whatsappUrl || phoneUrl);
  const pagePad = hasSticky
    ? "pb-[calc(var(--sticky-cta-height)+var(--chrome-height)+1rem)] md:pb-16"
    : "pb-[calc(var(--chrome-height)+1.5rem)]";

  return (
    <article className={cn("atlas-optical-center mx-auto w-full max-w-lg", pagePad)}>
      <div className="space-y-8">
        <BusinessHero
          name={business.name}
          coverUrl={business.coverUrl}
          logoUrl={business.logoUrl}
          verified={business.trust.verified}
          categoryName={business.category?.name ?? null}
          locationLabel={locationLabel}
          tagline={tagline}
        />

        <BusinessStats items={stats} />

        <BusinessQuickActions
          businessId={business.id}
          whatsappUrl={whatsappUrl}
          phoneUrl={phoneUrl}
          website={business.website}
          sharePayload={sharePayload}
          onWhatsApp={() =>
            track(whatsappUrl ? "WHATSAPP_CLICK" : "PHONE_CLICK")
          }
          onWebsite={() => track("WEBSITE_CLICK")}
          className="md:block"
        />

        <BusinessAbout
          description={business.description}
          specialties={specialties}
          operatingArea={locationLabel}
        />

        <BusinessFeaturedServices
          services={featuredServices}
          businessId={business.id}
          businessName={business.name}
          businessWhatsapp={business.whatsapp}
          businessLogoUrl={business.logoUrl}
        />

        <BusinessDiscoveryFeed business={business} pinnedIds={[]} />

        <BusinessTrust items={trustItems} />

        <BusinessContact fields={contactFields} />

        <BusinessSimilar items={similar} />

        <BusinessReviewsFoundation />
      </div>

      {whatsappUrl ? (
        <StickyContactBar
          href={whatsappUrl}
          label="Contact on WhatsApp"
          onClick={() => track("WHATSAPP_CLICK")}
          className="md:hidden"
        />
      ) : phoneUrl ? (
        <div
          className={cn(
            "fixed inset-x-0 z-30 border-t border-border/40 bg-background/90 backdrop-blur-xl md:hidden",
            "bottom-[calc(var(--chrome-height))]",
          )}
        >
          <div className="mx-auto flex w-full max-w-lg px-4 py-3">
            <a
              href={phoneUrl}
              onClick={() => track("PHONE_CLICK")}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_0_28px_rgba(225,29,72,0.28)]"
            >
              Contact business
            </a>
          </div>
        </div>
      ) : null}
    </article>
  );
}
