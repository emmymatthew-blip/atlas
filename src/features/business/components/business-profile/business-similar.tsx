"use client";

import Link from "next/link";
import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export type SimilarBusinessCard = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  coverUrl?: string | null;
  verified: boolean;
  category: { name: string } | null;
  location: { city: string; country: string } | null;
  place: { name: string } | null;
};

type BusinessSimilarProps = {
  items: SimilarBusinessCard[];
  className?: string;
};

export function BusinessSimilar({ items, className }: BusinessSimilarProps) {
  if (items.length === 0) return null;

  return (
    <section
      className={cn("space-y-3", className)}
      aria-labelledby="similar-businesses-heading"
    >
      <h2
        id="similar-businesses-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        Similar businesses
      </h2>
      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const location = item.place?.name
            ? item.place.name
            : item.location
              ? `${item.location.city}, ${item.location.country}`
              : null;

          return (
            <Link
              key={item.id}
              href={`/business/${item.slug}`}
              className="group w-[11.5rem] shrink-0 snap-start overflow-hidden rounded-2xl border border-border/50 bg-surface shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <div className="relative aspect-[5/3] bg-muted">
                {item.coverUrl || item.logoUrl ? (
                  <Image
                    src={item.coverUrl || item.logoUrl!}
                    alt=""
                    fill
                    sizes="184px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    unoptimized
                  />
                ) : (
                  <div className="absolute inset-0 bg-linear-to-br from-primary/20 to-muted" />
                )}
              </div>
              <div className="flex items-start gap-2 p-3">
                <div className="relative size-9 shrink-0 overflow-hidden rounded-xl border border-border/50 bg-muted">
                  {item.logoUrl ? (
                    <Image
                      src={item.logoUrl}
                      alt=""
                      fill
                      sizes="36px"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-xs font-semibold">
                      {item.name.slice(0, 1)}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 truncate font-display text-sm font-semibold">
                    {item.name}
                    {item.verified ? (
                      <BadgeCheck
                        className="size-3.5 shrink-0 text-premium"
                        aria-label="Verified"
                      />
                    ) : null}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {[item.category?.name, location]
                      .filter(Boolean)
                      .join(" · ") || "Business"}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
