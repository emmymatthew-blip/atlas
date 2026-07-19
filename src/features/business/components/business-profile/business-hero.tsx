"use client";

import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type BusinessHeroProps = {
  name: string;
  coverUrl: string | null;
  logoUrl: string | null;
  verified: boolean;
  categoryName: string | null;
  locationLabel: string | null;
  tagline: string | null;
  className?: string;
};

export function BusinessHero({
  name,
  coverUrl,
  logoUrl,
  verified,
  categoryName,
  locationLabel,
  tagline,
  className,
}: BusinessHeroProps) {
  return (
    <header
      className={cn(
        "relative -mx-4 -mt-4 overflow-hidden md:mx-0 md:-mt-6 md:rounded-[1.75rem] md:border md:border-border/40 md:shadow-media",
        className,
      )}
    >
      <div className="relative h-[42vw] min-h-[11.5rem] max-h-56 bg-muted md:h-56 md:max-h-none">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 640px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <div
            className="absolute inset-0 bg-linear-to-br from-primary/25 via-background to-muted"
            aria-hidden
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>

      <div className="relative -mt-12 px-4 pb-2 md:px-5">
        <div className="flex items-end gap-4">
          <div className="relative size-[5.5rem] shrink-0 overflow-hidden rounded-[1.35rem] border-[3px] border-background bg-muted shadow-media md:size-24">
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt=""
                fill
                sizes="96px"
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex h-full items-center justify-center font-display text-3xl font-semibold text-foreground">
                {name.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5 pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight md:text-[1.75rem]">
                {name}
              </h1>
              {verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-premium/15 px-2 py-0.5 text-xs font-medium text-premium">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  Verified
                </span>
              ) : null}
            </div>
            <p className="truncate text-sm text-muted-foreground">
              {[categoryName, locationLabel].filter(Boolean).join(" · ") ||
                "Business on Atlas"}
            </p>
          </div>
        </div>

        {tagline ? (
          <p className="mt-4 max-w-prose text-[15px] leading-relaxed text-foreground/85">
            {tagline}
          </p>
        ) : null}
      </div>
    </header>
  );
}
