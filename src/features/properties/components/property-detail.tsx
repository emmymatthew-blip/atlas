"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Bath,
  BedDouble,
  Expand,
  Home,
  MapPin,
  MoreHorizontal,
  ShieldCheck,
  Camera,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ImageCarousel } from "@/components/media/ImageCarousel";
import { ShareButton } from "@/components/share/share-sheet";
import { SaveButton } from "@/features/interactions/components/save-button";
import { ReportButton } from "@/features/admin/components/report-button";
import { StickyContactBar } from "@/features/discovery/components/sticky-contact-bar";
import { ServiceMediaLightbox } from "@/features/discovery/components/service-detail/service-media-lightbox";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import { discoveryDetailHref } from "@/features/discovery/utils/href";
import { evaluatePropertyTrust } from "@/features/properties/utils/trust";
import { trackClientEvent } from "@/features/analytics/services/client-analytics";
import { formatDiscoveryType, formatPrice } from "@/lib/format";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type PropertyDetailProps = {
  property: DiscoveryWithRelations;
};

function buildWhatsAppUrl(phone: string, title: string) {
  const digits = phone.replace(/[^\d+]/g, "").replace("+", "");
  const text = encodeURIComponent(
    `Hi! I found “${title}” on Atlas and I’m interested.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

function labelize(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

export function PropertyDetail({ property }: PropertyDetailProps) {
  const [reportOpen, setReportOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const whatsapp = property.whatsapp ?? property.business?.whatsapp ?? null;
  const trust = evaluatePropertyTrust(property);

  const locationLabel = property.place?.name
    ? property.place.name
    : property.location
      ? `${property.location.city}, ${property.location.country}`
      : null;

  const providerName =
    property.business?.name ||
    property.creator?.profile?.displayName ||
    property.creator?.username ||
    "Property lister";

  const providerHref = property.business?.slug
    ? `/business/${property.business.slug}`
    : property.creator?.username
      ? `/creator/${property.creator.username}`
      : null;

  const avatarUrl =
    property.business?.logoUrl || property.creator?.avatarUrl || null;
  const verified = Boolean(property.business?.verified);

  const priceLabel =
    formatPrice(property.price, property.currency ?? "NGN") ?? "Price on request";

  const listingLabel = property.listingType
    ? labelize(property.listingType)
    : null;
  const propertyTypeLabel = property.propertyType
    ? labelize(property.propertyType)
    : null;

  const featureList = useMemo(
    () =>
      (property.features ?? "")
        .split(/[\n,•·|]+/)
        .map((item) => item.trim())
        .filter((item) => item.length >= 2)
        .slice(0, 12),
    [property.features],
  );

  const sharePath = discoveryDetailHref({
    id: property.id,
    type: property.type,
  });
  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `${siteConfig.url}${sharePath}`;
  const sharePayload = {
    url: shareUrl,
    title: property.title,
    text: property.description ?? property.title,
  };

  const carouselImages = useMemo(
    () =>
      property.media
        .filter((item) => item.type === "IMAGE" || item.type === "VIDEO")
        .map((item) => ({
          id: item.id,
          url: item.url,
          thumbnailUrl: item.thumbnailUrl,
          type: item.type as "IMAGE" | "VIDEO",
          alt: property.title,
        })),
    [property.media, property.title],
  );

  useEffect(() => {
    void fetch(`/api/v1/properties/${property.id}`).catch(() => undefined);
    void fetch(`/api/v1/discoveries/${property.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "PROPERTY_VIEW" }),
    }).catch(() => undefined);
    trackClientEvent({
      event: "property_viewed",
      properties: { discovery_id: property.id, discovery_type: "PROPERTY" },
    });
  }, [property.id]);

  function openGallery(index: number) {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }

  function trackContact() {
    trackClientEvent({
      event: "property_contact_clicked",
      properties: {
        discovery_id: property.id,
        discovery_type: "PROPERTY",
      },
    });
    void fetch(`/api/v1/discoveries/${property.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "WHATSAPP_CONTACT" }),
    }).catch(() => undefined);
  }

  const hasSticky = Boolean(whatsapp);
  const pagePad = hasSticky
    ? "pb-[calc(var(--sticky-cta-height)+var(--chrome-height)+0.5rem)] md:pb-28"
    : "pb-[calc(var(--chrome-height)+1.5rem)]";

  const trustItems = [
    ...(verified
      ? [
          {
            id: "verified",
            icon: ShieldCheck,
            title: "Verified lister",
            body: "Business identity has been reviewed on Atlas.",
          },
        ]
      : [
          {
            id: "lister",
            icon: Home,
            title: "Atlas listing",
            body: "Listed on Atlas with contact channels.",
          },
        ]),
    ...(locationLabel
      ? [
          {
            id: "location",
            icon: MapPin,
            title: "Location",
            body: locationLabel,
          },
        ]
      : []),
    ...(carouselImages.length >= 3
      ? [
          {
            id: "gallery",
            icon: Camera,
            title: "Photo gallery",
            body: `${carouselImages.length} media items showing the property.`,
          },
        ]
      : []),
    ...(trust.signals.includes("Contact available")
      ? [
          {
            id: "contact",
            icon: BadgeCheck,
            title: "Direct contact",
            body: "Reach the owner or agent on WhatsApp.",
          },
        ]
      : []),
  ];

  return (
    <article className={cn("atlas-optical-center mx-auto w-full max-w-lg", pagePad)}>
      {/* Immersive media hero */}
      <section
        id="property-media-hero"
        className="relative -mx-4 -mt-4 overflow-hidden bg-muted md:mx-0 md:-mt-6 md:rounded-[1.75rem] md:border md:border-border/40 md:shadow-media"
        aria-label="Property gallery"
      >
        {carouselImages.length > 0 ? (
          <ImageCarousel
            images={carouselImages}
            aspectClassName="aspect-[3/4] min-h-[72vw] max-h-[82dvh] md:aspect-[4/5] md:min-h-[520px] md:max-h-[720px]"
            alt={property.title}
            sizes="(max-width: 768px) 100vw, 640px"
            unoptimized
            preferFullUrl
            showCounter
            showDots
            dotTone="light"
            onIndexChange={setActiveIndex}
            onItemClick={openGallery}
            className="bg-muted"
          />
        ) : (
          <div className="flex aspect-[3/4] min-h-[60vw] items-center justify-center text-sm text-muted-foreground md:min-h-[420px]">
            Photos coming soon
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/50 to-transparent md:rounded-b-[1.75rem]" />

        <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
            {formatDiscoveryType(property.type)}
          </Badge>
          {propertyTypeLabel ? (
            <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
              {propertyTypeLabel}
            </Badge>
          ) : null}
          {listingLabel ? (
            <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
              {listingLabel}
            </Badge>
          ) : null}
        </div>

        {carouselImages.length > 0 ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="absolute bottom-4 right-4 z-10 min-h-11 gap-1.5 border-0 bg-black/45 text-white backdrop-blur-md hover:bg-black/60 hover:text-white"
            onClick={() => openGallery(activeIndex)}
          >
            <Expand className="size-4" aria-hidden />
            View gallery
          </Button>
        ) : null}
      </section>

      <ServiceMediaLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        images={carouselImages}
        initialIndex={lightboxIndex}
        title={property.title}
      />

      <div className="space-y-8 pt-6">
        {/* Provider */}
        <section className="flex items-start justify-between gap-3">
          {providerHref ? (
            <Link
              href={providerHref}
              className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Avatar className="size-14 border border-border/50 shadow-soft">
                {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
                <AvatarFallback className="font-display text-base font-semibold">
                  {providerName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-1">
                <p className="flex items-center gap-1.5 truncate font-display text-lg font-semibold tracking-tight">
                  {providerName}
                  {verified ? (
                    <BadgeCheck
                      className="size-5 shrink-0 text-premium"
                      aria-label="Verified"
                    />
                  ) : null}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {[propertyTypeLabel, locationLabel]
                    .filter(Boolean)
                    .join(" · ") || "Property listing"}
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <Avatar className="size-14 border border-border/50">
                {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
                <AvatarFallback className="font-display text-base font-semibold">
                  {providerName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-1">
                <p className="truncate font-display text-lg font-semibold">
                  {providerName}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {[propertyTypeLabel, locationLabel]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/50">
              <MoreHorizontal className="size-5" />
              <span className="sr-only">More actions</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuItem
                className="min-h-11 cursor-pointer"
                onClick={() => setReportOpen(true)}
              >
                Report
              </DropdownMenuItem>
              {providerHref ? (
                <DropdownMenuItem
                  className="min-h-11 cursor-pointer"
                  onClick={() => {
                    window.location.href = providerHref;
                  }}
                >
                  View profile
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </section>

        {/* Title */}
        <header className="space-y-2">
          <h1 className="font-display text-[1.9rem] font-semibold leading-[1.12] tracking-tight text-foreground md:text-[2.2rem]">
            {property.title}
          </h1>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            {property.bedrooms != null ? (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="size-4 text-primary" aria-hidden />
                {property.bedrooms} bed
              </span>
            ) : null}
            {property.bathrooms != null ? (
              <span className="inline-flex items-center gap-1.5">
                <Bath className="size-4 text-primary" aria-hidden />
                {property.bathrooms} bath
              </span>
            ) : null}
            {locationLabel ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-primary" aria-hidden />
                {locationLabel}
              </span>
            ) : null}
          </div>
        </header>

        {/* About */}
        <section className="space-y-3" aria-labelledby="about-property-heading">
          <h2
            id="about-property-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            About this property
          </h2>
          {property.description ? (
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground/90">
              {property.description}
            </p>
          ) : (
            <p className="text-[15px] leading-7 text-muted-foreground">
              The lister hasn’t added a full description yet. Contact them for
              details, viewing times, and availability.
            </p>
          )}

          {featureList.length > 0 ? (
            <div className="space-y-2 pt-1">
              <h3 className="font-display text-base font-semibold tracking-tight">
                Features
              </h3>
              <ul className="space-y-2">
                {featureList.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[15px] leading-relaxed text-foreground/90"
                  >
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {/* Pricing */}
        <section className="relative overflow-hidden rounded-[1.35rem] border border-border/50 bg-surface p-5 shadow-soft">
          <div
            className="pointer-events-none absolute -right-8 -top-10 size-36 rounded-full bg-primary/10 blur-2xl"
            aria-hidden
          />
          <p className="text-caption font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Pricing
          </p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight text-primary md:text-3xl">
            {priceLabel}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {listingLabel
              ? `${listingLabel} price on Atlas`
              : "Listed price on Atlas"}
            {property.availability
              ? ` · ${labelize(String(property.availability))}`
              : ""}
          </p>
          {property.expiresAt ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Listing expires{" "}
              {new Date(property.expiresAt).toLocaleDateString(undefined, {
                dateStyle: "medium",
              })}
            </p>
          ) : null}
        </section>

        {/* Desktop contact + secondary */}
        {whatsapp ? (
          <section className="hidden space-y-2 md:block" aria-label="Contact">
            <a
              href={buildWhatsAppUrl(whatsapp, property.title)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackContact}
              className="inline-flex min-h-14 w-full items-center justify-center rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-[0_0_32px_rgba(225,29,72,0.28)] outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              Connect with owner
            </a>
            <div className="flex items-center justify-center gap-2 pt-1">
              <SaveButton
                targetType="DISCOVERY"
                targetId={property.id}
                className="min-h-11"
              />
              <ShareButton
                discoveryId={property.id}
                className="min-h-11"
                payload={sharePayload}
              />
            </div>
          </section>
        ) : (
          <section className="flex items-center gap-2" aria-label="Save and share">
            <SaveButton
              targetType="DISCOVERY"
              targetId={property.id}
              className="min-h-12 flex-1"
            />
            <ShareButton
              discoveryId={property.id}
              className="min-h-12 flex-1"
              payload={sharePayload}
            />
          </section>
        )}

        {/* Trust */}
        <section className="space-y-3" aria-labelledby="property-trust-heading">
          <h2
            id="property-trust-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            Trust & confidence
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {trustItems.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-border/50 bg-surface/90 p-4 shadow-soft"
                >
                  <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden />
                  </div>
                  <h3 className="font-medium text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Info table */}
        <section className="space-y-3" aria-labelledby="property-info-heading">
          <h2
            id="property-info-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            Property details
          </h2>
          <dl className="divide-y divide-border/40 overflow-hidden rounded-2xl border border-border/50 bg-surface/80">
            {[
              propertyTypeLabel
                ? { label: "Type", value: propertyTypeLabel }
                : null,
              listingLabel ? { label: "Listing", value: listingLabel } : null,
              property.bedrooms != null
                ? { label: "Bedrooms", value: String(property.bedrooms) }
                : null,
              property.bathrooms != null
                ? { label: "Bathrooms", value: String(property.bathrooms) }
                : null,
              locationLabel
                ? { label: "Location", value: locationLabel }
                : null,
              property.availability
                ? {
                    label: "Availability",
                    value: labelize(String(property.availability)),
                  }
                : null,
            ]
              .filter(Boolean)
              .map((field) => (
                <div
                  key={field!.label}
                  className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-3 px-4 py-3.5"
                >
                  <dt className="text-sm text-muted-foreground">
                    {field!.label}
                  </dt>
                  <dd className="text-sm font-medium text-foreground">
                    {field!.value}
                  </dd>
                </div>
              ))}
          </dl>
        </section>
      </div>

      {reportOpen ? (
        <ReportButton
          targetType="DISCOVERY"
          targetId={property.id}
          open={reportOpen}
          onOpenChange={setReportOpen}
          hideTrigger
        />
      ) : null}

      {/* Mobile sticky — primary contact only once */}
      {whatsapp ? (
        <StickyContactBar
          href={buildWhatsAppUrl(whatsapp, property.title)}
          label="Connect with owner"
          onClick={trackContact}
          className="md:hidden"
        >
          <SaveButton
            targetType="DISCOVERY"
            targetId={property.id}
            size="icon"
            label={false}
            className="min-h-12 min-w-12"
          />
          <ShareButton
            discoveryId={property.id}
            iconOnly
            size="icon"
            className="min-h-12 min-w-12"
            payload={sharePayload}
          />
        </StickyContactBar>
      ) : null}
    </article>
  );
}
