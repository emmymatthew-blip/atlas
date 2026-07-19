"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Bell,
  Bookmark,
  Building2,
  Calendar,
  ChevronRight,
  FileText,
  Package,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import type { ActivityItem, ActivityKind } from "@/features/interactions/types/activity";
import { relativeTimestamp } from "@/features/interactions/utils/activity-timeline";
import { cn } from "@/lib/utils";

const KIND_ICON: Partial<Record<ActivityKind, typeof Bell>> = {
  saved_item: Bookmark,
  new_service: Wrench,
  new_product: Package,
  new_event: Calendar,
  new_deal: Tag,
  business_update: Building2,
  quote_received: FileText,
  quote_reply: FileText,
  quote_accepted: FileText,
  quote_declined: FileText,
  quote_expiring: FileText,
  quote_request: FileText,
  deal_ending: Tag,
  event_reminder: Calendar,
  system_alert: Bell,
  generic_alert: Bell,
  follow_activity: Sparkles,
};

type ActivityCardProps = {
  item: ActivityItem;
  onOpen?: (item: ActivityItem) => void;
};

export function ActivityCard({ item, onOpen }: ActivityCardProps) {
  const Icon = KIND_ICON[item.kind] ?? Bell;
  const high = item.priority === "high";

  return (
    <Link
      href={item.href}
      onClick={() => onOpen?.(item)}
      className={cn(
        "flex gap-3 rounded-2xl border p-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50",
        high
          ? "border-primary/35 bg-primary/5 shadow-soft"
          : "border-border/50 bg-surface/90 hover:bg-muted/40",
      )}
    >
      <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
        {item.thumbnailUrl ? (
          <Image
            src={item.thumbnailUrl}
            alt=""
            fill
            sizes="56px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <div
            className={cn(
              "flex h-full items-center justify-center",
              high ? "bg-primary/15 text-primary" : "text-muted-foreground",
            )}
          >
            <Icon className="size-5" aria-hidden />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {item.badge ? (
              <p
                className={cn(
                  "text-[11px] font-semibold uppercase tracking-[0.08em]",
                  high ? "text-primary" : "text-muted-foreground",
                )}
              >
                {item.badge}
              </p>
            ) : null}
            <p className="truncate font-display text-[15px] font-semibold leading-snug">
              {item.title}
            </p>
          </div>
          <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
            {relativeTimestamp(item.createdAt)}
          </span>
        </div>
        {item.subtitle ? (
          <p className="truncate text-sm text-muted-foreground">{item.subtitle}</p>
        ) : null}
        {item.body ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-foreground/80">
            {item.body}
          </p>
        ) : null}
        <p className="inline-flex items-center gap-0.5 pt-0.5 text-xs font-medium text-primary">
          Open
          <ChevronRight className="size-3.5" aria-hidden />
        </p>
      </div>
    </Link>
  );
}
