"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ReportButton } from "@/features/admin/components/report-button";
import { RequestQuoteButton } from "@/features/quotes/components";
import { SaveButton } from "@/features/interactions/components/save-button";
import { ShareButton } from "@/components/share/share-sheet";
import { trackClientEvent } from "@/features/analytics";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import { discoveryDetailHref } from "@/features/discovery/utils/href";
import { isQuoteReadyService } from "@/lib/format";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { ServiceMediaHero } from "./service-media-hero";
import { ServiceProviderIdentity } from "./service-provider-identity";
import { ServiceQuickFacts } from "./service-quick-facts";
import { ServiceAbout } from "./service-about";
import { ServicePricingCard } from "./service-pricing";
import { ServiceTrustCards, type ServiceTrustItem } from "./service-trust";
import { ServiceInformation } from "./service-information";
import { ServiceStickyCta } from "./service-sticky-cta";
import { ServiceStickySummary } from "./service-sticky-summary";
import type { SimilarServiceCard } from "./service-similar";
import {
  getResponseExpectation,
  getServiceLocationLabel,
  getServiceMedia,
  getServicePricingPresentation,
  getServiceProvider,
  parseServiceHighlights,
} from "./service-detail-utils";

const ServiceSimilar = dynamic(
  () => import("./service-similar").then((m) => m.ServiceSimilar),
  { ssr: false, loading: () => <SimilarSkeleton /> },
);

const ServiceReviewsFoundation = dynamic(
  () => import("./service-reviews").then((m) => m.ServiceReviewsFoundation),
  { ssr: false, loading: () => <ReviewsSkeleton /> },
);

function SimilarSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <div className="h-6 w-40 animate-pulse rounded bg-muted" />
      <div className="flex gap-3 overflow-hidden">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-52 w-44 shrink-0 animate-pulse rounded-2xl bg-muted"
          />
        ))}
      </div>
    </div>
  );
}

function ReviewsSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <div className="h-6 w-24 animate-pulse rounded bg-muted" />
      <div className="h-36 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

type ServiceDetailProps = {
  discovery: DiscoveryWithRelations;
  similar?: SimilarServiceCard[];
};

export function ServiceDetail({
  discovery,
  similar = [],
}: ServiceDetailProps) {
  const [reportOpen, setReportOpen] = useState(false);

  const quoteReady = isQuoteReadyService(discovery);
  const provider = getServiceProvider(discovery);
  const locationLabel = getServiceLocationLabel(discovery);
  const media = getServiceMedia(discovery);
  const pricing = getServicePricingPresentation(discovery);
  const highlights = parseServiceHighlights(discovery.features);
  const responseExpectation = getResponseExpectation({
    quoteReady,
    responseRate: provider.responseRate,
  });

  const sharePath = discoveryDetailHref({
    id: discovery.id,
    type: discovery.type,
  });
  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `${siteConfig.url}${sharePath}`;
  const sharePayload = {
    url: shareUrl,
    title: discovery.title,
    text: discovery.description ?? discovery.title,
  };

  const trustItems = useMemo((): ServiceTrustItem[] => {
    const items: ServiceTrustItem[] = [
      {
        id: "verified",
        icon: "verified",
        title: provider.verified ? "Verified Provider" : "Atlas Provider",
        body: provider.verified
          ? "Identity and business details have been reviewed on Atlas."
          : "Listed on Atlas with a public profile and contact channels.",
      },
    ];
    if (locationLabel) {
      items.push({
        id: "location",
        icon: "location",
        title: "Local Presence",
        body: locationLabel,
      });
    }
    items.push({
      id: "response",
      icon: "response",
      title: "Typical Response Time",
      body: responseExpectation,
    });
    if (quoteReady) {
      items.push({
        id: "quote",
        icon: "quote",
        title: "Professional Quote Workflow",
        body: "Share your brief → review a proposal → accept when ready.",
      });
    }
    return items;
  }, [locationLabel, provider.verified, quoteReady, responseExpectation]);

  const infoFields = useMemo(() => {
    const fields: Array<{ label: string; value: string }> = [];
    if (discovery.category?.name) {
      fields.push({ label: "Category", value: discovery.category.name });
    }
    if (locationLabel) {
      fields.push({ label: "Location", value: locationLabel });
    }
    if (pricing.mode !== "UNKNOWN") {
      fields.push({
        label: "Pricing method",
        value:
          pricing.mode === "REQUEST_QUOTE"
            ? "Custom quote"
            : pricing.mode === "STARTING_FROM"
              ? "Starting from"
              : "Fixed price",
      });
    }
    if (discovery.availability) {
      fields.push({
        label: "Availability",
        value: String(discovery.availability)
          .toLowerCase()
          .replaceAll("_", " "),
      });
    }
    return fields;
  }, [discovery.availability, discovery.category?.name, locationLabel, pricing.mode]);

  useEffect(() => {
    trackClientEvent({
      event: "service_detail_view",
      properties: {
        discovery_id: discovery.id,
        business_id: provider.businessId ?? undefined,
        category_id: discovery.categoryId ?? undefined,
        discovery_type: "SERVICE",
        pricing_type: discovery.pricingType ?? undefined,
        quote_enabled: discovery.quoteEnabled,
      },
    });

    void fetch(`/api/v1/discoveries/${discovery.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "VIEW" }),
    }).catch(() => undefined);
  }, [
    discovery.categoryId,
    discovery.id,
    discovery.pricingType,
    discovery.quoteEnabled,
    provider.businessId,
  ]);

  function trackQuoteCta(source: string) {
    trackClientEvent({
      event: "quote_cta_clicked",
      properties: {
        discovery_id: discovery.id,
        business_id: provider.businessId ?? undefined,
        category_id: discovery.categoryId ?? undefined,
        source,
      },
    });
  }

  const pagePad = quoteReady
    ? "pb-[calc(var(--sticky-cta-height)+var(--chrome-height)+1.75rem)] md:pb-16"
    : "pb-[calc(var(--chrome-height)+1.5rem)]";

  return (
    <article className={cn("atlas-optical-center mx-auto w-full max-w-lg", pagePad)}>
      <ServiceStickySummary
        providerName={provider.name}
        providerAvatarUrl={provider.avatarUrl}
        serviceTitle={discovery.title}
        discoveryId={discovery.id}
        businessId={provider.businessId}
        categoryId={discovery.categoryId}
        categorySlug={discovery.category?.slug}
        quoteReady={quoteReady}
        onQuoteClick={() => trackQuoteCta("sticky_summary")}
      />

      <ServiceMediaHero
        title={discovery.title}
        categoryName={discovery.category?.name}
        images={media}
      />

      <div className="space-y-8 pt-6">
        <ServiceProviderIdentity
          name={provider.name}
          href={provider.href}
          avatarUrl={provider.avatarUrl}
          verified={provider.verified}
          categoryName={discovery.category?.name ?? null}
          locationLabel={locationLabel}
          joinedAt={provider.joinedAt}
          responseExpectation={responseExpectation}
          onReport={() => setReportOpen(true)}
          onProfileOpen={() => {
            trackClientEvent({
              event: "provider_profile_opened",
              properties: {
                discovery_id: discovery.id,
                business_id: provider.businessId ?? undefined,
                source: "service_detail",
              },
            });
          }}
        />

        <ServiceQuickFacts
          facts={{
            // Future analytics — hide until populated
            rating: null,
            reviewCount: null,
            completedServices: null,
            responseLabel: responseExpectation,
            locationLabel,
          }}
        />

        <header className="space-y-1.5">
          <h1 className="font-display text-[1.9rem] font-semibold leading-[1.12] tracking-tight text-foreground md:text-[2.2rem]">
            {discovery.title}
          </h1>
          {discovery.title.trim().split(/\s+/).length < 2 ? (
            <p className="text-sm text-muted-foreground">
              {discovery.category?.name
                ? `${discovery.category.name} service`
                : "Professional service on Atlas"}
            </p>
          ) : null}
        </header>

        <ServiceAbout
          description={discovery.description}
          highlights={highlights}
        />

        <ServicePricingCard pricing={pricing} />

        {/* Desktop primary CTA — not duplicated on mobile sticky */}
        {quoteReady ? (
          <section className="hidden space-y-2 md:block" aria-label="Request quote">
            <div onClick={() => trackQuoteCta("desktop_primary")}>
              <RequestQuoteButton
                discoveryId={discovery.id}
                businessId={provider.businessId}
                categoryId={discovery.categoryId}
                categorySlug={discovery.category?.slug}
                serviceTitle={discovery.title}
                size="lg"
                className="min-h-14 w-full text-base shadow-[0_0_32px_rgba(225,29,72,0.28)]"
              />
            </div>
            <p className="text-center text-sm text-muted-foreground">
              No obligation · Receive a professional proposal
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <div
                onClick={() =>
                  trackClientEvent({
                    event: "save_service",
                    properties: {
                      discovery_id: discovery.id,
                      source: "service_detail_desktop",
                    },
                  })
                }
              >
                <SaveButton
                  targetType="DISCOVERY"
                  targetId={discovery.id}
                  className="min-h-11"
                />
              </div>
              <div
                onClick={() =>
                  trackClientEvent({
                    event: "share_service",
                    properties: {
                      discovery_id: discovery.id,
                      source: "service_detail_desktop",
                    },
                  })
                }
              >
                <ShareButton
                  discoveryId={discovery.id}
                  className="min-h-11"
                  payload={sharePayload}
                />
              </div>
            </div>
          </section>
        ) : (
          <section className="flex items-center gap-2" aria-label="Save and share">
            <div
              className="flex-1"
              onClick={() =>
                trackClientEvent({
                  event: "save_service",
                  properties: {
                    discovery_id: discovery.id,
                    source: "service_detail",
                  },
                })
              }
            >
              <SaveButton
                targetType="DISCOVERY"
                targetId={discovery.id}
                className="min-h-12 w-full"
              />
            </div>
            <div
              className="flex-1"
              onClick={() =>
                trackClientEvent({
                  event: "share_service",
                  properties: {
                    discovery_id: discovery.id,
                    source: "service_detail",
                  },
                })
              }
            >
              <ShareButton
                discoveryId={discovery.id}
                className="min-h-12 w-full"
                payload={sharePayload}
              />
            </div>
          </section>
        )}

        <ServiceTrustCards items={trustItems} />

        <ServiceInformation fields={infoFields} />

        <ServiceSimilar
          items={similar}
          onItemClick={(id) => {
            trackClientEvent({
              event: "similar_service_clicked",
              properties: {
                discovery_id: discovery.id,
                related_discovery_id: id,
                source: "service_detail",
              },
            });
          }}
        />

        <ServiceReviewsFoundation />
      </div>

      {reportOpen ? (
        <ReportButton
          targetType="DISCOVERY"
          targetId={discovery.id}
          open={reportOpen}
          onOpenChange={setReportOpen}
          hideTrigger
        />
      ) : null}

      <ServiceStickyCta
        discoveryId={discovery.id}
        businessId={provider.businessId}
        categoryId={discovery.categoryId}
        categorySlug={discovery.category?.slug}
        serviceTitle={discovery.title}
        sharePayload={sharePayload}
        quoteReady={quoteReady}
        onQuoteClick={() => trackQuoteCta("sticky_cta")}
        onSave={() =>
          trackClientEvent({
            event: "save_service",
            properties: {
              discovery_id: discovery.id,
              source: "sticky_cta",
            },
          })
        }
        onShare={() =>
          trackClientEvent({
            event: "share_service",
            properties: {
              discovery_id: discovery.id,
              source: "sticky_cta",
            },
          })
        }
      />
    </article>
  );
}
