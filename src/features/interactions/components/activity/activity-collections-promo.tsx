"use client";

import Link from "next/link";
import Image from "next/image";
import { FolderPlus, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CollectionPreview = {
  id: string;
  name: string;
  itemCount: number;
  coverUrl: string | null;
};

type ActivityCollectionsPromoProps = {
  collections: CollectionPreview[];
  onOpen?: () => void;
  className?: string;
};

export function ActivityCollectionsPromo({
  collections,
  onOpen,
  className,
}: ActivityCollectionsPromoProps) {
  return (
    <section
      className={cn("space-y-3", className)}
      aria-labelledby="activity-collections-heading"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="activity-collections-heading"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Collections
        </h2>
        <Link
          href="/collections"
          onClick={onOpen}
          className="text-sm font-medium text-primary"
        >
          View all
        </Link>
      </div>

      {collections.length === 0 ? (
        <div className="rounded-2xl border border-border/50 bg-surface/80 p-4">
          <p className="text-sm text-muted-foreground">
            Organize saved discoveries into trip lists, shopping boards, and
            weekend plans.
          </p>
          <Link
            href="/collections"
            onClick={onOpen}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-3 min-h-11 gap-1.5",
            )}
          >
            <Plus className="size-4" aria-hidden />
            Create collection
          </Link>
        </div>
      ) : (
        <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] snap-x [&::-webkit-scrollbar]:hidden">
          <Link
            href="/collections"
            onClick={onOpen}
            className="flex w-28 shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border/60 bg-surface/50 px-3 py-4 text-center outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <FolderPlus className="size-5 text-primary" aria-hidden />
            <span className="text-xs font-medium">New</span>
          </Link>
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/collections/${collection.id}`}
              onClick={onOpen}
              className="w-28 shrink-0 snap-start overflow-hidden rounded-2xl border border-border/50 bg-surface shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <div className="relative aspect-square bg-muted">
                {collection.coverUrl ? (
                  <Image
                    src={collection.coverUrl}
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="absolute inset-0 bg-linear-to-br from-primary/20 to-muted" />
                )}
              </div>
              <div className="space-y-0.5 p-2">
                <p className="truncate text-xs font-semibold">{collection.name}</p>
                <p className="text-[10px] text-muted-foreground">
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
