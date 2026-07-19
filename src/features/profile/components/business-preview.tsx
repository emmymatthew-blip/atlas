"use client";

import Link from "next/link";
import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { HubBusinessPreview } from "@/features/profile/types/hub";
import { cn } from "@/lib/utils";

type BusinessPreviewProps = {
  businesses: HubBusinessPreview[];
};

export function BusinessPreview({ businesses }: BusinessPreviewProps) {
  return (
    <section className="space-y-3" aria-labelledby="business-preview-heading">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="business-preview-heading"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Business
        </h2>
        {businesses.length > 0 ? (
          <Link
            href="/business/dashboard"
            className="text-sm font-medium text-primary"
          >
            Dashboard
          </Link>
        ) : null}
      </div>

      {businesses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/60 bg-surface/40 px-4 py-8 text-center">
          <p className="font-display text-base font-semibold">
            Create your first business
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Get a storefront, quote inbox, and discovery hub for your brand.
          </p>
          <Link
            href="/business/create"
            className={cn(buttonVariants(), "mt-4 min-h-11")}
          >
            Create business
          </Link>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {businesses.map((business) => (
            <li key={business.id}>
              <Link
                href={`/business/${business.slug}`}
                className="flex min-h-16 items-center gap-3 rounded-2xl border border-border/50 bg-surface/90 p-3 shadow-soft outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-border/50 bg-muted">
                  {business.logoUrl ? (
                    <Image
                      src={business.logoUrl}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center font-display text-sm font-semibold">
                      {business.name.slice(0, 1)}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 truncate font-display text-sm font-semibold">
                    {business.name}
                    {business.verified ? (
                      <BadgeCheck
                        className="size-3.5 shrink-0 text-premium"
                        aria-label="Verified"
                      />
                    ) : null}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {[business.categoryName, business.status]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/business/create"
              className="inline-flex min-h-11 items-center text-sm font-medium text-primary"
            >
              Add another business
            </Link>
          </li>
        </ul>
      )}
    </section>
  );
}
