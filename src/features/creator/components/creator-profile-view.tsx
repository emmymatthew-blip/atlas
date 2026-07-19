"use client";

import Link from "next/link";
import { BadgeCheck, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FollowButton } from "@/features/interactions/components/follow-button";
import { ReportButton } from "@/features/admin/components/report-button";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import type { DiscoveryCardData } from "@/features/discovery/types/discovery";
import type { CreatorProfilePublic } from "@/features/creator/types/creator";
import { formatCreatorType } from "@/features/creator/utils/creator";
import { CREATOR_TYPE_LABELS } from "@/features/creator/types/creator";

type CreatorProfileViewProps = {
  creator: CreatorProfilePublic;
  discoveries: DiscoveryCardData[];
  collections: Array<{
    id: string;
    name: string;
    slug: string | null;
    description: string | null;
    _count: { items: number };
  }>;
  isOwner?: boolean;
};

export function CreatorProfileView({
  creator,
  discoveries,
  collections,
  isOwner,
}: CreatorProfileViewProps) {
  const locationLabel = creator.location
    ? `${creator.location.city}, ${creator.location.country}`
    : creator.creatorLocations[0] ?? null;

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-lg space-y-5 pb-24">
      <header className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold">
              {creator.displayName ?? creator.username ?? "Creator"}
            </h1>
            {creator.username ? (
              <p className="text-sm text-muted-foreground">@{creator.username}</p>
            ) : null}
          </div>
          <div className="flex flex-col items-end gap-2">
            {!isOwner ? (
              <FollowButton targetType="USER" targetId={creator.id} />
            ) : (
              <Link
                href="/creator/dashboard"
                className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                Dashboard
              </Link>
            )}
            {!isOwner ? (
              <ReportButton targetType="USER" targetId={creator.id} />
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {creator.creatorType ? (
            <Badge variant="secondary">
              {CREATOR_TYPE_LABELS[creator.creatorType] ??
                formatCreatorType(creator.creatorType)}
            </Badge>
          ) : null}
          {creator.localExpert ? (
            <Badge variant="creator" className="gap-1">
              <BadgeCheck className="size-3.5" />
              Local Expert
            </Badge>
          ) : null}
          <Badge variant="outline">
            Trust {creator.reputationScore.toFixed(0)}
          </Badge>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {creator.creatorBio || creator.bio || "Sharing local discoveries on Atlas."}
        </p>

        {locationLabel ? (
          <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5" />
            {locationLabel}
          </p>
        ) : null}

        <div className="grid grid-cols-4 gap-2 pt-1 text-center">
          {[
            ["Discoveries", creator.stats.discoveries],
            ["Collections", creator.stats.collections],
            ["Followers", creator.stats.followers],
            ["Saves", creator.stats.saves],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-xl bg-muted/50 px-2 py-2">
              <p className="font-display text-lg font-semibold">{value}</p>
              <p className="text-[10px] text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        {creator.creatorCategories.length ? (
          <div className="flex flex-wrap gap-1.5">
            {creator.creatorCategories.map((cat) => (
              <Badge key={cat} variant="outline">
                {cat}
              </Badge>
            ))}
          </div>
        ) : null}
      </header>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="size-4" />
          <h2 className="font-display text-lg font-semibold">Discoveries</h2>
        </div>
        {discoveries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No public discoveries yet.</p>
        ) : (
          <div className="space-y-4">
            {discoveries.map((item) => (
              <DiscoveryCardFrame key={item.id} size="list" discovery={item} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Collections</h2>
        {collections.length === 0 ? (
          <p className="text-sm text-muted-foreground">No shared collections yet.</p>
        ) : (
          <ul className="space-y-2">
            {collections.map((collection) => (
              <li key={collection.id}>
                <Link
                  href={
                    collection.slug
                      ? `/c/${collection.slug}`
                      : `/collections/${collection.id}`
                  }
                  className="block rounded-xl border border-border/70 px-3 py-3 hover:bg-muted/40"
                >
                  <p className="font-medium">{collection.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {collection._count.items} discoveries
                    {collection.description ? ` · ${collection.description}` : ""}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
