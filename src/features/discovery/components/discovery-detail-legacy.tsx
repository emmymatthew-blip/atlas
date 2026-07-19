"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  BookOpen,
  Expand,
  Lightbulb,
  ListOrdered,
  MapPin,
  MoreHorizontal,
  ShieldCheck,
  Sparkles,
  Star,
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
import { trackClientEvent } from "@/features/analytics/services/client-analytics";
import { formatDiscoveryType, formatPrice } from "@/lib/format";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type DiscoveryDetailLegacyProps = {
  discovery: DiscoveryWithRelations;
};

function buildWhatsAppUrl(phone: string, title: string) {
  const digits = phone.replace(/[^\d+]/g, "").replace("+", "");
  const text = encodeURIComponent(
    `Hi! I found “${title}” on Atlas and I’m interested.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

function aboutHeading(type: string) {
  switch (type) {
    case "GUIDE":
      return "About this guide";
    case "RECOMMENDATION":
      return "About this recommendation";
    case "LIST":
      return "About this list";
    case "LOCAL_TIP":
      return "About this tip";
    case "BUSINESS":
      return "About this update";
    case "POST":
      return "About this post";
    default:
      return "About this discovery";
  }
}

function accentLabel(type: string) {
  switch (type) {
    case "GUIDE":
      return "Guide";
    case "RECOMMENDATION":
      return "Pick";
    case "LIST":
      return "List";
    case "LOCAL_TIP":
      return "Local tip";
    case "BUSINESS":
      return "Business update";
    case "POST":
      return "Story";
    default:
      return formatDiscoveryType(type);
  }
}

function accentBody(type: string) {
  switch (type) {
    case "GUIDE":
      return "A curated path from a creator who knows the area.";
    case "RECOMMENDATION":
      return "A personal endorsement worth trying next.";
    case "LIST":
      return "A ranked set of finds you can save and revisit.";
    case "LOCAL_TIP":
      return "Insider knowledge from someone close to the place.";
    case "BUSINESS":
      return "News and moments shared by this business.";
    case "POST":
      return "A story shared with the Atlas community.";
    default:
      return "Shared on Atlas for people nearby to discover.";
  }
}

/**
 * Premium detail layout for community / fallback discovery types
 * (GUIDE, RECOMMENDATION, LIST, LOCAL_TIP, BUSINESS, POST, …).
 * Typed commerce surfaces use their dedicated detail pages instead.
 */
export function DiscoveryDetail({ discovery }: DiscoveryDetailLegacyProps) {
  const [reportOpen, setReportOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const whatsapp = discovery.whatsapp ?? discovery.business?.whatsapp ?? null;

  const locationLabel = discovery.place?.name
    ? discovery.place.name
    : discovery.location
      ? `${discovery.location.city}, ${discovery.location.country}`
      : null;

  const providerName =
    discovery.business?.name ||
    discovery.creator?.profile?.displayName ||
    discovery.creator?.username ||
    "Atlas creator";

  const providerHref = discovery.business?.slug
    ? `/business/${discovery.business.slug}`
    : discovery.creator?.username
      ? `/creator/${discovery.creator.username}`
      : null;

  const avatarUrl =
    discovery.business?.logoUrl || discovery.creator?.avatarUrl || null;
  const verified = Boolean(discovery.business?.verified);
  const priceLabel = formatPrice(discovery.price, discovery.currency ?? "NGN");
  const typeLabel = formatDiscoveryType(discovery.type);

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

  const carouselImages = useMemo(
    () =>
      discovery.media
        .filter((item) => item.type === "IMAGE" || item.type === "VIDEO")
        .map((item) => ({
          id: item.id,
          url: item.url,
          thumbnailUrl: item.thumbnailUrl,
          type: item.type as "IMAGE" | "VIDEO",
          alt: discovery.title,
        })),
    [discovery.media, discovery.title],
  );

  useEffect(() => {
    void fetch(`/api/v1/discoveries/${discovery.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "VIEW" }),
    }).catch(() => undefined);
  }, [discovery.id]);

  function openGallery(index: number) {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }

  function trackContact() {
    trackClientEvent({
      event: "whatsapp_clicked",
      properties: { discovery_id: discovery.id },
    });
    void fetch(`/api/v1/discoveries/${discovery.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "WHATSAPP_CONTACT" }),
    }).catch(() => undefined);
  }

  const trustItems = [
    {
      id: "creator",
      icon: verified ? BadgeCheck : Sparkles,
      title: verified ? "Verified publisher" : "Community share",
      body: verified
        ? "This comes from a verified Atlas business."
        : "Shared by a creator in the Atlas community.",
    },
    ...(locationLabel
      ? [
          {
            id: "location",
            icon: MapPin,
            title: "Local context",
            body: locationLabel,
          },
        ]
      : []),
    ...(discovery.type === "GUIDE"
      ? [
          {
            id: "guide",
            icon: BookOpen,
            title: "Curated guide",
            body: "Built to help you explore with less guesswork.",
          },
        ]
      : []),
    ...(discovery.type === "RECOMMENDATION"
      ? [
          {
            id: "rec",
            icon: Star,
            title: "Personal pick",
            body: "A recommendation the creator stands behind.",
          },
        ]
      : []),
    ...(discovery.type === "LIST"
      ? [
          {
            id: "list",
            icon: ListOrdered,
            title: "Structured list",
            body: "Easy to scan, save, and come back to later.",
          },
        ]
      : []),
    ...(discovery.type === "LOCAL_TIP"
      ? [
          {
            id: "tip",
            icon: Lightbulb,
            title: "Insider tip",
            body: "Practical advice from someone who knows the area.",
          },
        ]
      : []),
    {
      id: "trust",
      icon: ShieldCheck,
      title: "Message with care",
      body: "Use WhatsApp for details, timing, and follow-up questions.",
    },
  ];

  const pagePad = whatsapp
    ? "pb-[calc(var(--sticky-cta-height)+var(--chrome-height))] md:pb-28"
    : "pb-[calc(var(--chrome-height)+1.5rem)]";

  return (
    <article
      className={cn("atlas-optical-center mx-auto w-full max-w-lg", pagePad)}
    >
      <section
        id="discovery-media-hero"
        className="relative -mx-4 -mt-4 overflow-hidden bg-muted md:mx-0 md:-mt-6 md:rounded-[1.75rem] md:border md:border-border/40 md:shadow-media"
        aria-label={`${typeLabel} gallery`}
      >
        {carouselImages.length > 0 ? (
          <ImageCarousel
            images={carouselImages}
            aspectClassName="aspect-[3/4] min-h-[72vw] max-h-[82dvh] md:aspect-[4/5] md:min-h-[520px] md:max-h-[720px]"
            alt={discovery.title}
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
          <div className="flex aspect-[3/4] min-h-[60vw] flex-col items-center justify-center gap-2 bg-linear-to-br from-muted via-surface to-muted px-6 text-center text-sm text-muted-foreground md:min-h-[420px]">
            <div className="h-24 w-40 animate-pulse rounded-2xl bg-border/40" />
            Photos coming soon
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-black/50 to-transparent md:rounded-b-[1.75rem]" />

        <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap gap-2">
          <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
            {typeLabel}
          </Badge>
          {discovery.category?.name ? (
            <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
              {discovery.category.name}
            </Badge>
          ) : null}
        </div>

        {carouselImages.length > 0 ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="absolute right-4 bottom-4 z-10 min-h-11 gap-1.5 border-0 bg-black/45 text-white backdrop-blur-md hover:bg-black/60 hover:text-white"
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
        title={discovery.title}
      />

      <div className="space-y-8 pt-6">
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
                  {[discovery.category?.name, locationLabel]
                    .filter(Boolean)
                    .join(" · ") || typeLabel}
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
                  {[discovery.category?.name, locationLabel]
                    .filter(Boolean)
                    .join(" · ") || typeLabel}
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

        <header className="space-y-2">
          <h1 className="font-display text-[1.9rem] leading-[1.12] font-semibold tracking-tight text-foreground md:text-[2.2rem]">
            {discovery.title}
          </h1>
          {locationLabel ? (
            <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4 text-primary" aria-hidden />
              {locationLabel}
            </p>
          ) : null}
        </header>

        <section className="space-y-3" aria-labelledby="about-discovery-heading">
          <h2
            id="about-discovery-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            {aboutHeading(discovery.type)}
          </h2>
          {discovery.description ? (
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground/90">
              {discovery.description}
            </p>
          ) : (
            <p className="text-[15px] leading-7 text-muted-foreground">
              No full write-up yet. Message the creator for more context.
            </p>
          )}
        </section>

        <section className="relative overflow-hidden rounded-[1.35rem] border border-border/50 bg-surface p-5 shadow-soft">
          <div
            className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-primary/10 blur-2xl"
            aria-hidden
          />
          <p className="text-caption font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            {accentLabel(discovery.type)}
          </p>
          {priceLabel ? (
            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-primary md:text-3xl">
              {priceLabel}
            </p>
          ) : (
            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              {typeLabel}
            </p>
          )}
          <p className="mt-1 text-sm text-muted-foreground">
            {accentBody(discovery.type)}
          </p>
        </section>

        {whatsapp ? (
          <section className="hidden space-y-2 md:block" aria-label="Contact">
            <a
              href={buildWhatsAppUrl(whatsapp, discovery.title)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackContact}
              className="inline-flex min-h-14 w-full items-center justify-center rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-[0_0_32px_rgba(225,29,72,0.28)] outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              Connect on WhatsApp
            </a>
            <div className="flex items-center justify-center gap-2 pt-1">
              <SaveButton
                targetType="DISCOVERY"
                targetId={discovery.id}
                className="min-h-11"
              />
              <ShareButton
                discoveryId={discovery.id}
                className="min-h-11"
                payload={sharePayload}
              />
            </div>
          </section>
        ) : (
          <section className="flex items-center gap-2" aria-label="Save and share">
            <SaveButton
              targetType="DISCOVERY"
              targetId={discovery.id}
              className="min-h-12 flex-1"
            />
            <ShareButton
              discoveryId={discovery.id}
              className="min-h-12 flex-1"
              payload={sharePayload}
            />
          </section>
        )}

        <section className="space-y-3" aria-labelledby="discovery-trust-heading">
          <h2
            id="discovery-trust-heading"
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

        <section className="space-y-3" aria-labelledby="discovery-info-heading">
          <h2
            id="discovery-info-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            Details
          </h2>
          <dl className="divide-y divide-border/40 overflow-hidden rounded-2xl border border-border/50 bg-surface/80">
            {[
              { label: "Type", value: typeLabel },
              discovery.category
                ? { label: "Category", value: discovery.category.name }
                : null,
              locationLabel
                ? { label: "Location", value: locationLabel }
                : null,
              providerName
                ? { label: "Shared by", value: providerName }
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
          targetId={discovery.id}
          open={reportOpen}
          onOpenChange={setReportOpen}
          hideTrigger
        />
      ) : null}

      {whatsapp ? (
        <StickyContactBar
          href={buildWhatsAppUrl(whatsapp, discovery.title)}
          label="Connect on WhatsApp"
          onClick={trackContact}
          className="md:hidden"
        >
          <SaveButton
            targetType="DISCOVERY"
            targetId={discovery.id}
            size="icon"
            label={false}
            className="min-h-12 min-w-12"
          />
          <ShareButton
            discoveryId={discovery.id}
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
