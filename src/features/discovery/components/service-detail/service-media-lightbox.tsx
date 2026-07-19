"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ImageCarousel,
  type CarouselImage,
} from "@/components/media/ImageCarousel";
import { Button } from "@/components/ui/button";

type ServiceMediaLightboxProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: CarouselImage[];
  initialIndex?: number;
  title: string;
};

export function ServiceMediaLightbox({
  open,
  onOpenChange,
  images,
  initialIndex = 0,
  title,
}: ServiceMediaLightboxProps) {
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    if (open) setIndex(initialIndex);
  }, [open, initialIndex]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="fixed inset-0 top-0 left-0 z-50 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-black p-0 shadow-none sm:max-w-none"
        aria-describedby={undefined}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 text-white">
          <DialogTitle className="truncate font-display text-base font-semibold">
            {title}
          </DialogTitle>
          <div className="flex items-center gap-3">
            <span className="text-sm tabular-nums text-white/70">
              {images.length > 0 ? `${index + 1} / ${images.length}` : "0 / 0"}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="min-h-11 min-w-11 text-white hover:bg-white/10 hover:text-white"
              onClick={() => onOpenChange(false)}
            >
              <X className="size-5" />
              <span className="sr-only">Close gallery</span>
            </Button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center pb-[max(1rem,env(safe-area-inset-bottom))]">
          {images.length > 0 ? (
            <ImageCarousel
              key={`${open}-${initialIndex}`}
              images={images}
              initialIndex={initialIndex}
              aspectClassName="aspect-[3/4] max-h-[78dvh] w-full md:aspect-[4/5] md:max-w-xl"
              alt={title}
              sizes="100vw"
              unoptimized
              preferFullUrl
              showCounter={false}
              showDots
              dotTone="light"
              onIndexChange={setIndex}
              className="w-full bg-black"
            />
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
