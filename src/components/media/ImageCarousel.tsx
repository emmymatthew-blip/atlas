"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type CarouselImage = {
  id?: string;
  url: string;
  thumbnailUrl?: string | null;
  alt?: string;
  type?: "IMAGE" | "VIDEO";
};

export type ImageCarouselProps = {
  images: CarouselImage[];
  initialIndex?: number;
  /** Tailwind size/aspect class; defaults to Instagram-like portrait */
  aspectClassName?: string;
  className?: string;
  alt?: string;
  sizes?: string;
  /** Prefer full URL over thumbnail when true (detail pages) */
  preferFullUrl?: boolean;
  unoptimized?: boolean;
  /** Dot color tone for light vs dark media surfaces */
  dotTone?: "light" | "dark";
  /** Show / hide pagination dots (default true when multiple images) */
  showDots?: boolean;
  /** Show “1 / N” counter badge */
  showCounter?: boolean;
  /** Autoplay video slides when this carousel/slide is active */
  active?: boolean;
  onIndexChange?: (index: number) => void;
  /** Fired on tap (not swipe) — useful for opening detail pages / lightbox */
  onItemClick?: (index: number) => void;
};

/**
 * Instagram-style horizontal media carousel (Embla).
 * Primary interaction: swipe / drag. Dot indicators only — no arrow chrome.
 */
export function ImageCarousel({
  images,
  initialIndex = 0,
  aspectClassName = "aspect-4/5",
  className,
  alt = "Gallery image",
  sizes = "(max-width: 512px) 100vw, 448px",
  preferFullUrl = true,
  unoptimized = false,
  dotTone = "light",
  showDots = true,
  showCounter = false,
  active = true,
  onIndexChange,
  onItemClick,
}: ImageCarouselProps) {
  const safeImages = useMemo(
    () => images.filter((image) => Boolean(image.url || image.thumbnailUrl)),
    [images],
  );
  const startIndex = Math.min(
    Math.max(initialIndex, 0),
    Math.max(safeImages.length - 1, 0),
  );
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const didDrag = useRef(false);
  const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map());

  const [emblaRef, emblaApi] = useEmblaCarousel({
    axis: "x",
    align: "start",
    containScroll: "trimSnaps",
    dragFree: false,
    skipSnaps: false,
    loop: false,
    startIndex,
    duration: 22,
  });

  const [selectedIndex, setSelectedIndex] = useState(startIndex);
  const [loadedIndexes, setLoadedIndexes] = useState<Set<number>>(
    () => new Set([startIndex, Math.min(startIndex + 1, safeImages.length - 1)]),
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const index = emblaApi.selectedScrollSnap();
    setSelectedIndex(index);
    onIndexChange?.(index);
    setLoadedIndexes((prev) => {
      const next = new Set(prev);
      next.add(index);
      if (index > 0) next.add(index - 1);
      if (index < safeImages.length - 1) next.add(index + 1);
      return next;
    });
  }, [emblaApi, onIndexChange, safeImages.length]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (active && index === selectedIndex) {
        void video.play().catch(() => undefined);
      } else {
        video.pause();
        if (index !== selectedIndex) video.currentTime = 0;
      }
    });
  }, [active, selectedIndex]);

  if (safeImages.length === 0) {
    return (
      <div
        className={cn(
          "relative w-full overflow-hidden bg-muted",
          aspectClassName,
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn("relative w-full touch-pan-y", className)}
      onPointerDown={(event) => {
        pointerStart.current = { x: event.clientX, y: event.clientY };
        didDrag.current = false;
      }}
      onPointerMove={(event) => {
        if (!pointerStart.current) return;
        const dx = Math.abs(event.clientX - pointerStart.current.x);
        const dy = Math.abs(event.clientY - pointerStart.current.y);
        if (dx > 8 || dy > 8) didDrag.current = true;
      }}
      onClick={() => {
        if (didDrag.current) return;
        onItemClick?.(selectedIndex);
      }}
    >
      <div
        className={cn("overflow-hidden", aspectClassName)}
        ref={emblaRef}
        style={{ touchAction: "pan-y pinch-zoom" }}
      >
        <div className="flex h-full touch-pan-y will-change-transform">
          {safeImages.map((image, index) => {
            const src = preferFullUrl
              ? image.url || image.thumbnailUrl || ""
              : image.thumbnailUrl || image.url || "";
            const shouldLoad = loadedIndexes.has(index);
            const isVideo = image.type === "VIDEO";
            return (
              <div
                key={image.id ?? `${src}-${index}`}
                className="relative min-h-full min-w-0 flex-[0_0_100%] bg-muted"
              >
                {shouldLoad ? (
                  isVideo ? (
                    <video
                      ref={(node) => {
                        if (node) videoRefs.current.set(index, node);
                        else videoRefs.current.delete(index);
                      }}
                      src={image.url}
                      className="absolute inset-0 h-full w-full object-cover"
                      muted
                      loop
                      playsInline
                      preload={index === selectedIndex ? "metadata" : "none"}
                      poster={image.thumbnailUrl || undefined}
                      draggable={false}
                    />
                  ) : (
                    <Image
                      src={src}
                      alt={image.alt ?? `${alt} ${index + 1}`}
                      fill
                      sizes={sizes}
                      className="object-cover select-none"
                      draggable={false}
                      priority={index === startIndex}
                      loading={index === startIndex ? "eager" : "lazy"}
                      unoptimized={unoptimized}
                    />
                  )
                ) : (
                  <div
                    className="absolute inset-0 animate-pulse bg-linear-to-br from-muted via-secondary to-muted"
                    aria-hidden
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showCounter && safeImages.length > 0 ? (
        <div
          className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium tabular-nums text-white backdrop-blur-md"
          aria-hidden
        >
          {selectedIndex + 1} / {safeImages.length}
        </div>
      ) : null}

      {showDots && safeImages.length > 1 ? (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-3 pb-3 pt-8",
            dotTone === "light"
              ? "bg-linear-to-t from-black/35 to-transparent"
              : "bg-linear-to-t from-black/20 to-transparent",
          )}
          aria-hidden
        >
          <div className="flex items-center gap-1.5">
            {safeImages.map((image, index) => (
              <span
                key={image.id ?? `dot-${index}`}
                className={cn(
                  "size-1.5 rounded-full transition-all duration-200",
                  index === selectedIndex
                    ? "scale-110 bg-white"
                    : "bg-white/45",
                )}
              />
            ))}
          </div>
        </div>
      ) : null}

      <span className="sr-only" aria-live="polite">
        Media {selectedIndex + 1} of {safeImages.length}
      </span>
    </div>
  );
}
