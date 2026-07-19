"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Camera,
  Expand,
  MapPin,
  MoreHorizontal,
  Package,
  Percent,
  ShieldCheck,
  Tag,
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

type ProductDetailProps = {
  product: DiscoveryWithRelations;
};

function buildWhatsAppUrl(phone: string, title: string) {
  const digits = phone.replace(/[^\d+]/g, "").replace("+", "");
  const text = encodeURIComponent(
    `Hi! I found “${title}” on Atlas and I’m interested.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

function labelize(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function ProductDetail({ product }: ProductDetailProps) {
  const [reportOpen, setReportOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const isDeal = product.type === "DEAL";
  const whatsapp = product.whatsapp ?? product.business?.whatsapp ?? null;

  const locationLabel = product.place?.name
    ? product.place.name
    : product.location
      ? `${product.location.city}, ${product.location.country}`
      : null;

  const sellerName =
    product.business?.name ||
    product.creator?.profile?.displayName ||
    product.creator?.username ||
    "Seller";

  const sellerHref = product.business?.slug
    ? `/business/${product.business.slug}`
    : product.creator?.username
      ? `/creator/${product.creator.username}`
      : null;

  const avatarUrl =
    product.business?.logoUrl || product.creator?.avatarUrl || null;
  const verified = Boolean(product.business?.verified);

  const priceLabel =
    formatPrice(product.price, product.currency ?? "NGN") ?? "Price on request";

  const conditionLabel = product.condition
    ? labelize(String(product.condition))
    : null;
  const availabilityLabel = product.availability
    ? labelize(String(product.availability))
    : null;

  const sharePath = discoveryDetailHref({
    id: product.id,
    type: product.type,
  });
  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `${siteConfig.url}${sharePath}`;
  const sharePayload = {
    url: shareUrl,
    title: product.title,
    text: product.description ?? product.title,
  };

  const carouselImages = useMemo(
    () =>
      product.media
        .filter((item) => item.type === "IMAGE" || item.type === "VIDEO")
        .map((item) => ({
          id: item.id,
          url: item.url,
          thumbnailUrl: item.thumbnailUrl,
          type: item.type as "IMAGE" | "VIDEO",
          alt: product.title,
        })),
    [product.media, product.title],
  );

  useEffect(() => {
    void fetch(`/api/v1/products/${product.id}`).catch(() => undefined);
    void fetch(`/api/v1/discoveries/${product.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "PRODUCT_VIEW" }),
    }).catch(() => undefined);
    trackClientEvent({
      event: "product_viewed",
      properties: {
        discovery_id: product.id,
        discovery_type: product.type,
      },
    });
  }, [product.id, product.type]);

  function openGallery(index: number) {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }

  function trackContact() {
    trackClientEvent({
      event: "product_contact_clicked",
      properties: {
        discovery_id: product.id,
        discovery_type: product.type,
      },
    });
    void fetch(`/api/v1/discoveries/${product.id}/interactions`, {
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
            title: "Verified seller",
            body: "Business identity has been reviewed on Atlas.",
          },
        ]
      : [
          {
            id: "seller",
            icon: Package,
            title: "Atlas listing",
            body: "Listed on Atlas with contact channels.",
          },
        ]),
    ...(conditionLabel
      ? [
          {
            id: "condition",
            icon: Tag,
            title: "Condition",
            body: `${conditionLabel} — as described by the seller.`,
          },
        ]
      : []),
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
            body: `${carouselImages.length} photos so you can inspect before you message.`,
          },
        ]
      : []),
    ...(isDeal
      ? [
          {
            id: "deal",
            icon: Percent,
            title: "Limited-time deal",
            body: product.expiresAt
              ? `Offer ends ${new Date(product.expiresAt).toLocaleDateString(undefined, { dateStyle: "medium" })}.`
              : "Act while this promotion is still live.",
          },
        ]
      : []),
  ];

  return (
    <article className={cn("atlas-optical-center mx-auto w-full max-w-lg", pagePad)}>
      <section
        id="product-media-hero"
        className="relative -mx-4 -mt-4 overflow-hidden bg-muted md:mx-0 md:-mt-6 md:rounded-[1.75rem] md:border md:border-border/40 md:shadow-media"
        aria-label="Product gallery"
      >
        {carouselImages.length > 0 ? (
          <ImageCarousel
            images={carouselImages}
            aspectClassName="aspect-[3/4] min-h-[72vw] max-h-[82dvh] md:aspect-[4/5] md:min-h-[520px] md:max-h-[720px]"
            alt={product.title}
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
            {formatDiscoveryType(product.type)}
          </Badge>
          {conditionLabel ? (
            <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
              {conditionLabel}
            </Badge>
          ) : null}
          {availabilityLabel ? (
            <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
              {availabilityLabel}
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
        title={product.title}
      />

      <div className="space-y-8 pt-6">
        <section className="flex items-start justify-between gap-3">
          {sellerHref ? (
            <Link
              href={sellerHref}
              className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Avatar className="size-14 border border-border/50 shadow-soft">
                {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
                <AvatarFallback className="font-display text-base font-semibold">
                  {sellerName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-1">
                <p className="flex items-center gap-1.5 truncate font-display text-lg font-semibold tracking-tight">
                  {sellerName}
                  {verified ? (
                    <BadgeCheck
                      className="size-5 shrink-0 text-premium"
                      aria-label="Verified"
                    />
                  ) : null}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {[product.category?.name, locationLabel]
                    .filter(Boolean)
                    .join(" · ") || (isDeal ? "Deal listing" : "Product listing")}
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <Avatar className="size-14 border border-border/50">
                {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
                <AvatarFallback className="font-display text-base font-semibold">
                  {sellerName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-1">
                <p className="truncate font-display text-lg font-semibold">
                  {sellerName}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {[product.category?.name, locationLabel]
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
              {sellerHref ? (
                <DropdownMenuItem
                  className="min-h-11 cursor-pointer"
                  onClick={() => {
                    window.location.href = sellerHref;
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
            {product.title}
          </h1>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            {conditionLabel ? (
              <span className="inline-flex items-center gap-1.5">
                <Tag className="size-4 text-primary" aria-hidden />
                {conditionLabel}
              </span>
            ) : null}
            {locationLabel ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-primary" aria-hidden />
                {locationLabel}
              </span>
            ) : null}
            {product.category ? (
              <span className="inline-flex items-center gap-1.5">
                <Package className="size-4 text-primary" aria-hidden />
                {product.category.name}
              </span>
            ) : null}
          </div>
        </header>

        <section className="space-y-3" aria-labelledby="about-product-heading">
          <h2
            id="about-product-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            {isDeal ? "About this deal" : "About this product"}
          </h2>
          {product.description ? (
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground/90">
              {product.description}
            </p>
          ) : (
            <p className="text-[15px] leading-7 text-muted-foreground">
              The seller hasn’t added a full description yet. Message them for
              details, condition notes, and pickup options.
            </p>
          )}
        </section>

        <section className="relative overflow-hidden rounded-[1.35rem] border border-border/50 bg-surface p-5 shadow-soft">
          <div
            className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-primary/10 blur-2xl"
            aria-hidden
          />
          <p className="text-caption font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            {isDeal ? "Deal price" : "Price"}
          </p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight text-primary md:text-3xl">
            {priceLabel}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {availabilityLabel
              ? `${availabilityLabel} on Atlas`
              : "Listed price on Atlas"}
            {conditionLabel ? ` · ${conditionLabel}` : ""}
          </p>
          {product.expiresAt ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {isDeal ? "Offer expires" : "Listing expires"}{" "}
              {new Date(product.expiresAt).toLocaleDateString(undefined, {
                dateStyle: "medium",
              })}
            </p>
          ) : null}
        </section>

        {whatsapp ? (
          <section className="hidden space-y-2 md:block" aria-label="Contact">
            <a
              href={buildWhatsAppUrl(whatsapp, product.title)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackContact}
              className="inline-flex min-h-14 w-full items-center justify-center rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-[0_0_32px_rgba(225,29,72,0.28)] outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              Connect with seller
            </a>
            <div className="flex items-center justify-center gap-2 pt-1">
              <SaveButton
                targetType="DISCOVERY"
                targetId={product.id}
                className="min-h-11"
              />
              <ShareButton
                discoveryId={product.id}
                className="min-h-11"
                payload={sharePayload}
              />
            </div>
          </section>
        ) : (
          <section className="flex items-center gap-2" aria-label="Save and share">
            <SaveButton
              targetType="DISCOVERY"
              targetId={product.id}
              className="min-h-12 flex-1"
            />
            <ShareButton
              discoveryId={product.id}
              className="min-h-12 flex-1"
              payload={sharePayload}
            />
          </section>
        )}

        <section className="space-y-3" aria-labelledby="product-trust-heading">
          <h2
            id="product-trust-heading"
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

        <section className="space-y-3" aria-labelledby="product-info-heading">
          <h2
            id="product-info-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            Listing details
          </h2>
          <dl className="divide-y divide-border/40 overflow-hidden rounded-2xl border border-border/50 bg-surface/80">
            {[
              {
                label: "Type",
                value: formatDiscoveryType(product.type),
              },
              conditionLabel
                ? { label: "Condition", value: conditionLabel }
                : null,
              availabilityLabel
                ? { label: "Availability", value: availabilityLabel }
                : null,
              product.category
                ? { label: "Category", value: product.category.name }
                : null,
              locationLabel
                ? { label: "Location", value: locationLabel }
                : null,
              product.expiresAt
                ? {
                    label: isDeal ? "Offer ends" : "Expires",
                    value: new Date(product.expiresAt).toLocaleDateString(
                      undefined,
                      { dateStyle: "medium" },
                    ),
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
          targetId={product.id}
          open={reportOpen}
          onOpenChange={setReportOpen}
          hideTrigger
        />
      ) : null}

      {whatsapp ? (
        <StickyContactBar
          href={buildWhatsAppUrl(whatsapp, product.title)}
          label="Connect with seller"
          onClick={trackContact}
          className="md:hidden"
        >
          <SaveButton
            targetType="DISCOVERY"
            targetId={product.id}
            size="icon"
            label={false}
            className="min-h-12 min-w-12"
          />
          <ShareButton
            discoveryId={product.id}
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
