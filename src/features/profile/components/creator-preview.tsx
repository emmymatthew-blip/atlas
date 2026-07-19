"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import type { PersonalHubData } from "@/features/profile/types/hub";
import { cn } from "@/lib/utils";

type CreatorPreviewProps = {
  creator: PersonalHubData["creator"];
};

export function CreatorPreview({ creator }: CreatorPreviewProps) {
  return (
    <section className="space-y-3" aria-labelledby="creator-preview-heading">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="creator-preview-heading"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Creator
        </h2>
        {creator.isCreator ? (
          <div className="flex items-center gap-3">
            {creator.username ? (
              <Link
                href={`/creator/${creator.username}`}
                className="text-sm font-medium text-primary"
              >
                Profile
              </Link>
            ) : null}
            <Link
              href="/creator/dashboard"
              className="text-sm font-medium text-primary"
            >
              Dashboard
            </Link>
          </div>
        ) : null}
      </div>

      {!creator.isCreator ? (
        <div className="rounded-2xl border border-dashed border-border/60 bg-surface/40 px-4 py-8 text-center">
          <p className="font-display text-base font-semibold">Start creating</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Become a creator to publish discoveries and grow your presence.
          </p>
          <Link
            href="/creator/become"
            className={cn(buttonVariants(), "mt-4 min-h-11")}
          >
            Become a creator
          </Link>
        </div>
      ) : creator.discoveries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/60 bg-surface/40 px-4 py-8 text-center">
          <p className="font-display text-base font-semibold">
            No discoveries yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish your first service, product, or event.
          </p>
          <Link href="/create" className={cn(buttonVariants(), "mt-4 min-h-11")}>
            Create discovery
          </Link>
        </div>
      ) : (
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] snap-x [&::-webkit-scrollbar]:hidden">
          {creator.discoveries.map((item) => (
            <DiscoveryCardFrame
              key={item.id}
              size="rail-sm"
              className="snap-start"
              discovery={{
                id: item.id,
                type: item.type ?? "POST",
                title: item.title,
                description: null,
                whatsapp: null,
                price: null,
                currency: "NGN",
                media: item.thumbnailUrl
                  ? [
                      {
                        id: `${item.id}-thumb`,
                        url: item.thumbnailUrl,
                        thumbnailUrl: item.thumbnailUrl,
                        type: "IMAGE",
                      },
                    ]
                  : [],
                category: null,
                location: null,
                place: null,
                business: null,
                creator: null,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
