"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, MapPin, Share2, BadgeCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageCarousel } from "@/components/media/ImageCarousel";
import { ShareSheet } from "@/components/share/share-sheet";
import { WhatsAppCta } from "@/components/cta/whatsapp-cta";
import { cn } from "@/lib/utils";
import {
  formatDiscoveryType,
  formatPrice,
  formatServicePricing,
  isQuoteReadyService,
} from "@/lib/format";
import type { DiscoveryCardData } from "@/features/discovery/types/discovery";
import { discoveryDetailHref } from "@/features/discovery/utils/href";
import { getConnectionHint, pickMediaUrl } from "@/features/mobile";
import { RequestQuoteButton } from "@/features/quotes/components";

export type DiscoveryCardVariant =
  | "feed"
  | "compact"
  | "detail"
  /** @deprecated use compact */
  | "default";

type DiscoveryCardProps = {
  discovery: DiscoveryCardData;
  className?: string;
  variant?: DiscoveryCardVariant;
  active?: boolean;
  onSaveChange?: (saved: boolean) => void;
  onShare?: () => void;
  onWhatsApp?: () => void;
  onClick?: () => void;
};

function buildWhatsAppUrl(phone: string, title: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  const text = encodeURIComponent(`Hi! I found "${title}" on Atlas.`);
  return `https://wa.me/${digits.replace("+", "")}?text=${text}`;
}

function headerName(discovery: DiscoveryCardData) {
  return (
    discovery.business?.name ??
    discovery.creator?.displayName ??
    discovery.creator?.username ??
    "Atlas explorer"
  );
}

function headerInitial(discovery: DiscoveryCardData) {
  return headerName(discovery).slice(0, 1).toUpperCase();
}

function identityAvatarUrl(discovery: DiscoveryCardData) {
  return discovery.business?.logoUrl || discovery.creator?.avatarUrl || null;
}

function normalizeVariant(variant: DiscoveryCardVariant): "feed" | "compact" | "detail" {
  if (variant === "default") return "compact";
  return variant;
}

export function DiscoveryCard({
  discovery,
  className,
  variant = "feed",
  active = false,
  onSaveChange,
  onShare,
  onWhatsApp,
  onClick,
}: DiscoveryCardProps) {
  const router = useRouter();
  const mode = normalizeVariant(variant);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveBurst, setSaveBurst] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const connectionHint = getConnectionHint();
  const lowBandwidth =
    connectionHint === "slow" || connectionHint === "save-data";
  const whatsapp = discovery.whatsapp ?? discovery.business?.whatsapp ?? null;
  const showQuote = isQuoteReadyService(discovery);
  const servicePricing =
    discovery.type === "SERVICE"
      ? formatServicePricing({
          pricingType: discovery.pricingType,
          quoteEnabled: discovery.quoteEnabled,
          price: discovery.price,
          startingPrice: discovery.startingPrice,
          currency: discovery.currency,
        })
      : null;
  const priceLabel =
    servicePricing ??
    formatPrice(discovery.price, discovery.currency ?? "NGN");
  const detailHref = discoveryDetailHref({
    id: discovery.id,
    type: discovery.type,
  });
  const locationLabel = discovery.place?.name
    ? discovery.place.name
    : discovery.location
      ? `${discovery.location.city}, ${discovery.location.country}`
      : null;
  const profileHref = discovery.business?.slug
    ? `/business/${discovery.business.slug}`
    : discovery.creator?.username
      ? `/creator/${discovery.creator.username}`
      : null;
  const typeLabel = formatDiscoveryType(discovery.type);
  const avatarUrl = identityAvatarUrl(discovery);
  const ownerLabel = headerName(discovery);

  const carouselImages = useMemo(
    () =>
      discovery.media
        .filter((item) => item.type === "IMAGE" || item.type === "VIDEO")
        .map((item) => {
        const isVideo = item.type === "VIDEO";
        const url =
          !isVideo && lowBandwidth
            ? pickMediaUrl({
                url: item.url,
                thumbnailUrl: item.thumbnailUrl,
                hint: connectionHint,
              })
            : item.url;
        return {
          id: item.id,
          url,
          thumbnailUrl: item.thumbnailUrl,
          type: item.type,
          alt: discovery.title,
        };
      }),
    [connectionHint, discovery.media, discovery.title, lowBandwidth],
  );

  function openDetail() {
    onClick?.();
    router.push(detailHref);
  }

  useEffect(() => {
    let cancelled = false;
    void fetch(
      `/api/v1/saves?targetType=DISCOVERY&targetId=${discovery.id}`,
    )
      .then((response) => response.json())
      .then((payload) => {
        if (!cancelled && payload.success) {
          setSaved(Boolean(payload.data.saved));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [discovery.id]);

  async function handleSave(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (saving) return;
    setSaving(true);
    try {
      const response = await fetch("/api/v1/saves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: "DISCOVERY",
          targetId: discovery.id,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result?.error?.message ?? "Sign in to save");
      }
      const nextSaved = Boolean(result.data.saved);
      setSaved(nextSaved);
      if (nextSaved) {
        setSaveBurst(true);
        window.setTimeout(() => setSaveBurst(false), 450);
      }
      onSaveChange?.(nextSaved);
      toast.success(nextSaved ? "Saved" : "Removed from saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign in to save");
    } finally {
      setSaving(false);
    }
  }

  function handleShare(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (onShare) {
      onShare();
      return;
    }
    setShareOpen(true);
  }

  const sharePayload = {
    url: `${typeof window !== "undefined" ? window.location.origin : ""}${detailHref}`,
    title: discovery.title,
    text: discovery.description ?? discovery.title,
  };

  const identity = (tone: "light" | "dark") => {
    const content = (
      <>
        <Avatar
          className={cn(
            "size-10",
            tone === "dark" && "ring-2 ring-white/20",
          )}
        >
          {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
          <AvatarFallback
            className={cn(tone === "dark" && "bg-white/10 text-white")}
          >
            {headerInitial(discovery)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div
            className={cn(
              "flex items-center gap-1.5 truncate text-sm font-semibold",
              tone === "dark" ? "text-white" : "text-foreground",
            )}
          >
            {ownerLabel}
            {discovery.business?.verified ? (
              <BadgeCheck
                className="size-4 shrink-0 text-premium"
                aria-label="Verified"
              />
            ) : null}
          </div>
          <p
            className={cn(
              "text-caption truncate",
              tone === "dark" ? "text-white/70" : "text-muted-foreground",
            )}
          >
            {[typeLabel, discovery.category?.name].filter(Boolean).join(" · ")}
          </p>
        </div>
      </>
    );

    if (profileHref) {
      return (
        <Link
          href={profileHref}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          {content}
        </Link>
      );
    }
    return (
      <div className="flex min-w-0 flex-1 items-center gap-3">{content}</div>
    );
  };

  const iconActionClass =
    "rounded-full border-0 bg-white/12 text-white backdrop-blur-md hover:bg-white/22";

  const floatingActions = (
    <div className="pointer-events-auto flex flex-col items-center gap-3">
      <motion.div whileTap={{ scale: 0.9 }}>
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className={cn(
            iconActionClass,
            saved && "bg-signal/90 text-signal-foreground hover:bg-signal",
            saveBurst && "atlas-save-burst",
          )}
          aria-label={saved ? "Remove save" : "Save"}
          aria-pressed={saved}
          disabled={saving}
          onClick={(event) => void handleSave(event)}
        >
          <Bookmark className={cn("size-5", saved && "fill-current")} />
        </Button>
      </motion.div>
      <motion.div whileTap={{ scale: 0.9 }}>
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className={iconActionClass}
          aria-label="Share"
          onClick={(event) => void handleShare(event)}
        >
          <Share2 className="size-5" />
        </Button>
      </motion.div>
    </div>
  );

  const shareSheet = (
    <ShareSheet
      open={shareOpen}
      onOpenChange={setShareOpen}
      payload={sharePayload}
      discoveryId={discovery.id}
    />
  );

  /* ——— FeedCard ——— */
  if (mode === "feed") {
    return (
      <article
        className={cn(
          "relative flex h-full min-h-[22rem] w-full flex-col overflow-hidden bg-background text-white",
          className,
        )}
      >
        <div className="absolute inset-0 z-0">
          {carouselImages.length > 0 ? (
            <ImageCarousel
              images={carouselImages}
              aspectClassName="h-full"
              className="h-full"
              alt={discovery.title}
              sizes="100vw"
              unoptimized
              active={active && !lowBandwidth}
              preferFullUrl={!lowBandwidth}
              onItemClick={openDetail}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted text-caption text-muted-foreground">
              No media
            </div>
          )}
          {/* Media scrim stays dark so overlaid copy remains readable in both themes */}
          <div
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-black/35"
            aria-hidden
          />
        </div>

        <div className="pointer-events-none relative z-10 flex h-full flex-col p-4 pb-5">
          <div className="pointer-events-auto pt-1">{identity("dark")}</div>

          <div className="mt-auto flex items-end gap-3">
            <div className="pointer-events-auto min-w-0 flex-1 space-y-3">
              <button
                type="button"
                className="block max-w-[90%] space-y-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                onClick={openDetail}
              >
                <h2 className="font-display text-2xl font-bold leading-tight tracking-tight">
                  {discovery.title}
                </h2>
                <AnimatePresence initial={false}>
                  {discovery.description ? (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="line-clamp-2 text-caption text-white/80"
                    >
                      {discovery.description}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-white/75">
                  {locationLabel ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden />
                      {locationLabel}
                    </span>
                  ) : null}
                  {priceLabel ? (
                    <span className="font-semibold text-white">{priceLabel}</span>
                  ) : null}
                </div>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {showQuote ? (
                  <RequestQuoteButton
                    discoveryId={discovery.id}
                    businessId={discovery.business?.id}
                    categorySlug={discovery.category?.slug}
                    serviceTitle={discovery.title}
                    size="sm"
                    className="bg-primary/95 text-primary-foreground shadow-none"
                  />
                ) : null}
                {whatsapp ? (
                  <WhatsAppCta
                    href={buildWhatsAppUrl(whatsapp, discovery.title)}
                    label="Connect"
                    variant="feed"
                    className="w-auto max-w-full"
                    onClick={() => onWhatsApp?.()}
                  />
                ) : null}
              </div>
            </div>

            {floatingActions}
          </div>
        </div>

        {shareSheet}
      </article>
    );
  }

  /* ——— DetailCard ——— */
  if (mode === "detail") {
    return (
      <article
        className={cn(
          "atlas-fade-in overflow-hidden rounded-2xl border border-border/50 bg-surface shadow-soft",
          className,
        )}
      >
        <div className="relative bg-muted">
          {carouselImages.length > 0 ? (
            <ImageCarousel
              images={carouselImages}
              aspectClassName="aspect-4/5"
              alt={discovery.title}
              sizes="(max-width: 768px) 100vw, 480px"
              unoptimized
              preferFullUrl
            />
          ) : (
            <div className="flex aspect-4/5 items-center justify-center text-caption text-muted-foreground">
              No media
            </div>
          )}
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex gap-2">
            <Badge variant="secondary">{typeLabel}</Badge>
            {discovery.category ? (
              <Badge variant="outline">{discovery.category.name}</Badge>
            ) : null}
          </div>
        </div>

        <div className="space-y-4 p-4">
          {identity("light")}
          <div className="space-y-2">
            <h1 className="text-page text-foreground">{discovery.title}</h1>
            {priceLabel ? (
              <p className="font-display text-2xl font-bold text-primary">
                {discovery.pricingType === "REQUEST_QUOTE"
                  ? "Custom pricing available"
                  : priceLabel}
              </p>
            ) : null}
            {discovery.description ? (
              <p className="text-body text-muted-foreground">
                {discovery.description}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3 text-caption text-muted-foreground">
            {locationLabel ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden />
                {locationLabel}
              </span>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            {showQuote ? (
              <RequestQuoteButton
                discoveryId={discovery.id}
                businessId={discovery.business?.id}
                categorySlug={discovery.category?.slug}
                serviceTitle={discovery.title}
                className="w-full"
              />
            ) : null}
            <div className="flex items-center gap-2">
              {whatsapp ? (
                <WhatsAppCta
                  href={buildWhatsAppUrl(whatsapp, discovery.title)}
                  label={
                    discovery.type === "SERVICE"
                      ? "Contact Provider"
                      : "Connect on WhatsApp"
                  }
                  variant="inline"
                  className="flex-1"
                  onClick={() => onWhatsApp?.()}
                />
              ) : null}
              <Button
                type="button"
                size="icon"
                variant={saved ? "default" : "outline"}
                aria-label={saved ? "Remove save" : "Save"}
                disabled={saving}
                onClick={(event) => void handleSave(event)}
              >
                <Bookmark className={cn("size-4", saved && "fill-current")} />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label="Share"
                onClick={(event) => void handleShare(event)}
              >
                <Share2 className="size-4" />
              </Button>
            </div>
          </div>
        </div>
        {shareSheet}
      </article>
    );
  }

  /* ——— CompactCard (legacy bordered list style; prefer DiscoveryCardFrame + feed) ——— */
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "overflow-hidden rounded-2xl border border-border/50 bg-surface text-surface-foreground shadow-soft",
        className,
      )}
    >
      <div className="relative bg-muted">
        {carouselImages.length > 0 ? (
          <ImageCarousel
            images={carouselImages}
            aspectClassName="aspect-4/5"
            alt={discovery.title}
            sizes="(max-width: 768px) 100vw, 420px"
            unoptimized
            preferFullUrl
            onItemClick={openDetail}
          />
        ) : (
          <button
            type="button"
            className="flex aspect-4/5 w-full items-center justify-center text-caption text-muted-foreground"
            onClick={openDetail}
          >
            No media
          </button>
        )}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex gap-2">
          <Badge variant="secondary">{typeLabel}</Badge>
          {discovery.category ? (
            <Badge variant="outline">{discovery.category.name}</Badge>
          ) : null}
        </div>
      </div>

      <div className="space-y-3 p-4">
        {identity("light")}

        <button
          type="button"
          className="block w-full space-y-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          onClick={openDetail}
        >
          <h2 className="text-section text-foreground">{discovery.title}</h2>
          {discovery.description ? (
            <p className="text-caption line-clamp-2 text-muted-foreground">
              {discovery.description}
            </p>
          ) : null}
        </button>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted-foreground">
          {locationLabel ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden />
              {locationLabel}
            </span>
          ) : null}
          {priceLabel ? (
            <span className="font-semibold text-foreground">{priceLabel}</span>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          {showQuote ? (
            <RequestQuoteButton
              discoveryId={discovery.id}
              businessId={discovery.business?.id}
              categorySlug={discovery.category?.slug}
              serviceTitle={discovery.title}
              size="sm"
              className="w-full"
            />
          ) : null}
          <div className="flex items-center gap-2">
            {whatsapp ? (
              <WhatsAppCta
                href={buildWhatsAppUrl(whatsapp, discovery.title)}
                label="Connect"
                variant="inline"
                className="h-11 flex-1"
                onClick={() => onWhatsApp?.()}
              />
            ) : null}
            <Button
              type="button"
              size="icon"
              variant={saved ? "default" : "outline"}
              className={cn(saved && "bg-signal text-signal-foreground hover:bg-signal/90")}
              aria-label={saved ? "Remove save" : "Save"}
              aria-pressed={saved}
              disabled={saving}
              onClick={(event) => void handleSave(event)}
            >
              <Bookmark className={cn("size-4", saved && "fill-current")} />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Share"
              onClick={(event) => void handleShare(event)}
            >
              <Share2 className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {shareSheet}
    </motion.article>
  );
}

/** Named exports for variant clarity */
export function FeedCard(props: Omit<DiscoveryCardProps, "variant">) {
  return <DiscoveryCard {...props} variant="feed" />;
}

export function CompactCard(props: Omit<DiscoveryCardProps, "variant">) {
  return <DiscoveryCard {...props} variant="compact" />;
}

export function DetailCard(props: Omit<DiscoveryCardProps, "variant">) {
  return <DiscoveryCard {...props} variant="detail" />;
}
