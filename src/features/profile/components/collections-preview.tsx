"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { HubCollectionPreview } from "@/features/profile/types/hub";
import { cn } from "@/lib/utils";

type CollectionsPreviewProps = {
  collections: HubCollectionPreview[];
};

/** Premium immersive collection cover tiles (same visual language as feed cards). */
export function CollectionsPreview({ collections }: CollectionsPreviewProps) {
  const savedTotal = collections.reduce((sum, c) => sum + c.itemCount, 0);

  return (
    <section
      className="space-y-3"
      aria-labelledby="collections-preview-heading"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2
            id="collections-preview-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            Collections
          </h2>
          {savedTotal > 0 ? (
            <p className="text-xs text-muted-foreground">
              {savedTotal} saved across collections
            </p>
          ) : null}
        </div>
        <Link href="/collections" className="text-sm font-medium text-primary">
          View all
        </Link>
      </div>

      {collections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/60 bg-surface/40 px-4 py-8 text-center">
          <p className="font-display text-base font-semibold">
            No collections yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Group saved discoveries into lists for trips, shopping, and more.
          </p>
          <Link
            href="/collections"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-4 min-h-11 gap-1.5",
            )}
          >
            <Plus className="size-4" aria-hidden />
            Create collection
          </Link>
        </div>
      ) : (
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] snap-x [&::-webkit-scrollbar]:hidden">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/collections/${collection.id}`}
              className={cn(
                "relative h-[14rem] w-[10.5rem] shrink-0 snap-start overflow-hidden rounded-2xl bg-background shadow-soft ring-1 ring-border/40",
                "outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              )}
            >
              {collection.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={collection.coverUrl}
                  alt=""
                  className="absolute inset-0 size-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-linear-to-br from-primary/30 via-muted to-background" />
              )}
              <div
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-black/20"
                aria-hidden
              />
              <div className="relative z-10 flex h-full flex-col justify-end p-3 text-white">
                <p className="line-clamp-2 font-display text-sm font-semibold leading-snug">
                  {collection.name}
                </p>
                <p className="mt-0.5 text-[11px] text-white/75">
                  {collection.itemCount} saved
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
