"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  Expand,
  ExternalLink,
  MapPin,
  MoreHorizontal,
  ShieldCheck,
  Ticket,
  Users,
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
import { formatDiscoveryType } from "@/lib/format";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type EventDetailProps = {
  event: DiscoveryWithRelations;
};

function buildWhatsAppUrl(phone: string, title: string) {
  const digits = phone.replace(/[^\d+]/g, "").replace("+", "");
  const text = encodeURIComponent(
    `Hi! I found “${title}” on Atlas and I’m interested.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

function formatWhen(value: Date | string | null | undefined) {
  if (!value) return null;
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function EventDetail({ event }: EventDetailProps) {
  const [reportOpen, setReportOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const whatsapp = event.whatsapp ?? event.business?.whatsapp ?? null;
  const locationLabel = event.place?.name
    ? event.place.name
    : event.location
      ? `${event.location.city}, ${event.location.country}`
      : null;

  const hostName =
    event.organizer ||
    event.business?.name ||
    event.creator?.profile?.displayName ||
    event.creator?.username ||
    "Event host";

  const hostHref = event.business?.slug
    ? `/business/${event.business.slug}`
    : event.creator?.username
      ? `/creator/${event.creator.username}`
      : null;

  const avatarUrl =
    event.business?.logoUrl || event.creator?.avatarUrl || null;
  const verified = Boolean(event.business?.verified);
  const startsLabel = formatWhen(event.startsAt);
  const endsLabel = formatWhen(event.endsAt);

  const sharePath = discoveryDetailHref({ id: event.id, type: event.type });
  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `${siteConfig.url}${sharePath}`;
  const sharePayload = {
    url: shareUrl,
    title: event.title,
    text: event.description ?? event.title,
  };

  const carouselImages = useMemo(
    () =>
      event.media
        .filter((item) => item.type === "IMAGE" || item.type === "VIDEO")
        .map((item) => ({
          id: item.id,
          url: item.url,
          thumbnailUrl: item.thumbnailUrl,
          type: item.type as "IMAGE" | "VIDEO",
          alt: event.title,
        })),
    [event.media, event.title],
  );

  useEffect(() => {
    void fetch(`/api/v1/events/${event.id}`).catch(() => undefined);
    void fetch(`/api/v1/discoveries/${event.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "EVENT_VIEW" }),
    }).catch(() => undefined);
    trackClientEvent({
      event: "event_viewed",
      properties: { discovery_id: event.id, discovery_type: "EVENT" },
    });
  }, [event.id]);

  function openGallery(index: number) {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }

  function trackContact() {
    trackClientEvent({
      event: "event_contact_clicked",
      properties: { discovery_id: event.id, discovery_type: "EVENT" },
    });
    void fetch(`/api/v1/discoveries/${event.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "WHATSAPP_CONTACT" }),
    }).catch(() => undefined);
  }

  const hasSticky = Boolean(whatsapp || event.externalUrl);
  const pagePad = hasSticky
    ? "pb-[calc(var(--sticky-cta-height)+var(--chrome-height)+0.5rem)] md:pb-28"
    : "pb-[calc(var(--chrome-height)+1.5rem)]";

  const trustItems = [
    {
      id: "host",
      icon: verified ? ShieldCheck : Users,
      title: verified ? "Verified host" : "Atlas event",
      body: verified
        ? "Host business identity has been reviewed on Atlas."
        : "Listed on Atlas with public event details.",
    },
    ...(startsLabel
      ? [
          {
            id: "schedule",
            icon: CalendarDays,
            title: "Scheduled",
            body: endsLabel
              ? `${startsLabel} → ${endsLabel}`
              : `Starts ${startsLabel}`,
          },
        ]
      : []),
    ...(event.venue || locationLabel
      ? [
          {
            id: "venue",
            icon: MapPin,
            title: "Venue",
            body: [event.venue, locationLabel].filter(Boolean).join(" · "),
          },
        ]
      : []),
    ...(event.externalUrl
      ? [
          {
            id: "tickets",
            icon: Ticket,
            title: "Registration",
            body: "Tickets or RSVP stay on the host’s external link.",
          },
        ]
      : []),
  ];

  return (
    <article className={cn("atlas-optical-center mx-auto w-full max-w-lg", pagePad)}>
      <section
        id="event-media-hero"
        className="relative -mx-4 -mt-4 overflow-hidden bg-muted md:mx-0 md:-mt-6 md:rounded-[1.75rem] md:border md:border-border/40 md:shadow-media"
        aria-label="Event gallery"
      >
        {carouselImages.length > 0 ? (
          <ImageCarousel
            images={carouselImages}
            aspectClassName="aspect-[3/4] min-h-[72vw] max-h-[82dvh] md:aspect-[4/5] md:min-h-[520px] md:max-h-[720px]"
            alt={event.title}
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

        <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap gap-2">
          <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
            {formatDiscoveryType(event.type)}
          </Badge>
          {event.category ? (
            <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
              {event.category.name}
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
        title={event.title}
      />

      <div className="space-y-8 pt-6">
        <section className="flex items-start justify-between gap-3">
          {hostHref ? (
            <Link
              href={hostHref}
              className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Avatar className="size-14 border border-border/50 shadow-soft">
                {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
                <AvatarFallback className="font-display text-base font-semibold">
                  {hostName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-1">
                <p className="flex items-center gap-1.5 truncate font-display text-lg font-semibold tracking-tight">
                  {hostName}
                  {verified ? (
                    <BadgeCheck
                      className="size-5 shrink-0 text-premium"
                      aria-label="Verified"
                    />
                  ) : null}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {[event.venue, locationLabel].filter(Boolean).join(" · ") ||
                    "Event host"}
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <Avatar className="size-14 border border-border/50">
                {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
                <AvatarFallback className="font-display text-base font-semibold">
                  {hostName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-1">
                <p className="truncate font-display text-lg font-semibold">
                  {hostName}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {[event.venue, locationLabel].filter(Boolean).join(" · ")}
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
            </DropdownMenuContent>
          </DropdownMenu>
        </section>

        <header className="space-y-2">
          <h1 className="font-display text-[1.9rem] leading-[1.12] font-semibold tracking-tight text-foreground md:text-[2.2rem]">
            {event.title}
          </h1>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            {startsLabel ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4 text-primary" aria-hidden />
                {startsLabel}
              </span>
            ) : null}
            {event.venue || locationLabel ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-primary" aria-hidden />
                {[event.venue, locationLabel].filter(Boolean).join(" · ")}
              </span>
            ) : null}
          </div>
        </header>

        <section className="space-y-3" aria-labelledby="about-event-heading">
          <h2
            id="about-event-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            About this event
          </h2>
          {event.description ? (
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground/90">
              {event.description}
            </p>
          ) : (
            <p className="text-[15px] leading-7 text-muted-foreground">
              The host hasn’t added a full description yet. Check the schedule
              and registration link for details.
            </p>
          )}
        </section>

        <section className="relative overflow-hidden rounded-[1.35rem] border border-border/50 bg-surface p-5 shadow-soft">
          <div
            className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-primary/10 blur-2xl"
            aria-hidden
          />
          <p className="text-caption font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            When
          </p>
          <p className="mt-2 font-display text-xl font-bold tracking-tight text-primary md:text-2xl">
            {startsLabel ?? "Date TBA"}
          </p>
          {endsLabel ? (
            <p className="mt-1 text-sm text-muted-foreground">Ends {endsLabel}</p>
          ) : null}
        </section>

        {(whatsapp || event.externalUrl) ? (
          <section className="hidden space-y-2 md:block" aria-label="Actions">
            {event.externalUrl ? (
              <a
                href={event.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-[0_0_32px_rgba(225,29,72,0.28)] outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <ExternalLink className="size-4" />
                Register / tickets
              </a>
            ) : null}
            {whatsapp ? (
              <a
                href={buildWhatsAppUrl(whatsapp, event.title)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackContact}
                className={cn(
                  "inline-flex min-h-14 w-full items-center justify-center rounded-xl px-4 text-base font-semibold outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                  event.externalUrl
                    ? "border border-border bg-background text-foreground hover:bg-muted"
                    : "bg-primary text-primary-foreground shadow-[0_0_32px_rgba(225,29,72,0.28)]",
                )}
              >
                Connect with host
              </a>
            ) : null}
            <div className="flex items-center justify-center gap-2 pt-1">
              <SaveButton
                targetType="DISCOVERY"
                targetId={event.id}
                className="min-h-11"
              />
              <ShareButton
                discoveryId={event.id}
                className="min-h-11"
                payload={sharePayload}
              />
            </div>
          </section>
        ) : (
          <section className="flex items-center gap-2" aria-label="Save and share">
            <SaveButton
              targetType="DISCOVERY"
              targetId={event.id}
              className="min-h-12 flex-1"
            />
            <ShareButton
              discoveryId={event.id}
              className="min-h-12 flex-1"
              payload={sharePayload}
            />
          </section>
        )}

        <section className="space-y-3" aria-labelledby="event-trust-heading">
          <h2
            id="event-trust-heading"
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

        <section className="space-y-3" aria-labelledby="event-info-heading">
          <h2
            id="event-info-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            Event details
          </h2>
          <dl className="divide-y divide-border/40 overflow-hidden rounded-2xl border border-border/50 bg-surface/80">
            {[
              startsLabel ? { label: "Starts", value: startsLabel } : null,
              endsLabel ? { label: "Ends", value: endsLabel } : null,
              event.venue ? { label: "Venue", value: event.venue } : null,
              locationLabel
                ? { label: "Location", value: locationLabel }
                : null,
              event.organizer
                ? { label: "Organizer", value: event.organizer }
                : null,
              event.category
                ? { label: "Category", value: event.category.name }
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
          targetId={event.id}
          open={reportOpen}
          onOpenChange={setReportOpen}
          hideTrigger
        />
      ) : null}

      {hasSticky ? (
        <StickyContactBar
          href={
            event.externalUrl ||
            (whatsapp ? buildWhatsAppUrl(whatsapp, event.title) : "#")
          }
          label={event.externalUrl ? "Register / tickets" : "Connect with host"}
          onClick={event.externalUrl ? undefined : trackContact}
          className="md:hidden"
        >
          <SaveButton
            targetType="DISCOVERY"
            targetId={event.id}
            size="icon"
            label={false}
            className="min-h-12 min-w-12"
          />
          <ShareButton
            discoveryId={event.id}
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
