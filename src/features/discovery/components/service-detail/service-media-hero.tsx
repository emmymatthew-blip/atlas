"use client";

import { useMemo, useState } from "react";
import { Expand } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageCarousel } from "@/components/media/ImageCarousel";
import { ServiceMediaLightbox } from "./service-media-lightbox";
import type { ServiceMediaItem } from "./service-detail-utils";
import { formatDiscoveryType } from "@/lib/format";
import { cn } from "@/lib/utils";

type ServiceMediaHeroProps = {
  title: string;
  categoryName?: string | null;
  images: ServiceMediaItem[];
  className?: string;
};

export function ServiceMediaHero({
  title,
  categoryName,
  images,
  className,
}: ServiceMediaHeroProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const carouselImages = useMemo(
    () =>
      images.map((item) => ({
        id: item.id,
        url: item.url,
        thumbnailUrl: item.thumbnailUrl,
        type: item.type,
        alt: item.alt,
      })),
    [images],
  );

  function openAt(index: number) {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }

  return (
    <>
      <section
        id="service-media-hero"
        className={cn(
          "relative -mx-4 -mt-4 overflow-hidden bg-muted md:mx-0 md:-mt-6 md:rounded-[1.75rem] md:border md:border-border/40 md:shadow-media",
          className,
        )}
        aria-label="Service gallery"
      >
        {carouselImages.length > 0 ? (
          <ImageCarousel
            images={carouselImages}
            aspectClassName="aspect-[3/4] min-h-[72vw] max-h-[82dvh] md:aspect-[4/5] md:min-h-[520px] md:max-h-[720px]"
            alt={title}
            sizes="(max-width: 768px) 100vw, 640px"
            unoptimized
            preferFullUrl
            showCounter
            showDots
            dotTone="light"
            onIndexChange={setActiveIndex}
            onItemClick={openAt}
            className="bg-muted"
          />
        ) : (
          <div className="flex aspect-[3/4] min-h-[60vw] flex-col items-center justify-center gap-2 bg-linear-to-br from-muted via-surface to-muted px-6 text-center md:min-h-[420px]">
            <div className="h-24 w-40 animate-pulse rounded-2xl bg-border/40" />
            <p className="text-sm text-muted-foreground">
              Work examples coming soon
            </p>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/50 to-transparent md:rounded-b-[1.75rem]" />

        <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
            {formatDiscoveryType("SERVICE")}
          </Badge>
          {categoryName ? (
            <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
              {categoryName}
            </Badge>
          ) : null}
        </div>

        {carouselImages.length > 0 ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="absolute bottom-4 right-4 z-10 min-h-11 gap-1.5 border-0 bg-black/45 text-white backdrop-blur-md hover:bg-black/60 hover:text-white"
            onClick={() => openAt(activeIndex)}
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
        title={title}
      />
    </>
  );
}
