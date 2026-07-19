"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Settings2 } from "lucide-react";
import { ErrorState } from "@/components/common";
import { NotificationPreferencesForm } from "@/features/notifications/components/notification-preferences-form";
import { trackClientEvent } from "@/features/analytics";
import type {
  ActivityFeedResponse,
  ActivityItem,
  ActivityTab,
} from "@/features/interactions/types/activity";
import { groupActivityTimeline } from "@/features/interactions/utils/activity-timeline";
import { ActivityTabs } from "./activity/activity-tabs";
import { ActivityTimeline } from "./activity/activity-timeline";
import { ActivityEmptyState } from "./activity/activity-empty-state";
import { ActivityCollectionsPromo } from "./activity/activity-collections-promo";
import { ActivitySkeleton } from "./activity/activity-skeleton";
import { cn } from "@/lib/utils";

const VALID_TABS: ActivityTab[] = [
  "all",
  "following",
  "saved",
  "quotes",
  "alerts",
];

function parseTab(raw: string | null): ActivityTab {
  if (raw && VALID_TABS.includes(raw as ActivityTab)) {
    return raw as ActivityTab;
  }
  // Legacy deep-links
  if (raw === "notifications" || raw === "preferences") return "alerts";
  if (raw === "activity") return "all";
  return "all";
}

export function ActivityExperience() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = parseTab(searchParams.get("tab"));
  const showPrefs =
    searchParams.get("prefs") === "1" ||
    searchParams.get("tab") === "preferences";

  const [items, setItems] = useState<ActivityItem[]>([]);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [collections, setCollections] = useState<
    ActivityFeedResponse["collectionsPreview"]
  >([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const setTab = useCallback(
    (next: ActivityTab) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", next);
      params.delete("prefs");
      router.replace(`/activity?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  const load = useCallback(
    async (options?: { append?: boolean; cursor?: string | null }) => {
      const append = Boolean(options?.append);
      if (append) setLoadingMore(true);
      else {
        setLoading(true);
        setError(false);
      }

      try {
        const qs = new URLSearchParams({
          tab,
          limit: "15",
        });
        if (options?.cursor) qs.set("cursor", options.cursor);

        const response = await fetch(`/api/v1/activity?${qs}`);
        const payload = await response.json();
        if (!response.ok || !payload.success) {
          setError(true);
          return;
        }

        const data = payload.data as ActivityFeedResponse;
        setUnreadAlerts(data.unreadAlerts ?? 0);
        setCollections(data.collectionsPreview ?? []);
        setHasMore(Boolean(data.hasMore));
        setCursor(data.nextCursor);

        setItems((prev) => {
          if (!append) return data.items ?? [];
          const seen = new Set(prev.map((item) => item.id));
          return [
            ...prev,
            ...(data.items ?? []).filter((item) => !seen.has(item.id)),
          ];
        });
      } catch {
        setError(true);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [tab],
  );

  useEffect(() => {
    trackClientEvent({
      event: "activity_viewed",
      properties: { source: tab },
    });
    void load();
  }, [load, tab]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && cursor) {
          void load({ append: true, cursor });
        }
      },
      { rootMargin: "280px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [cursor, hasMore, load, loading, loadingMore]);

  const groups = useMemo(() => groupActivityTimeline(items), [items]);

  function trackOpen(item: ActivityItem) {
    if (item.kind === "saved_item") {
      trackClientEvent({
        event: "saved_opened",
        properties: {
          discovery_id: item.discoveryId ?? undefined,
          source: "activity_saved",
        },
      });
      return;
    }
    if (item.quoteRequestId) {
      trackClientEvent({
        event: "quote_opened",
        properties: {
          quote_request_id: item.quoteRequestId,
          source: "activity_quotes",
        },
      });
      return;
    }
    if (item.notificationId) {
      trackClientEvent({
        event: "alert_opened",
        properties: {
          discovery_id: item.discoveryId ?? undefined,
          source: "activity_alerts",
        },
      });
      void fetch(`/api/v1/notifications/${item.notificationId}`, {
        method: "PATCH",
      }).catch(() => undefined);
      return;
    }
    if (
      item.kind.startsWith("new_") ||
      item.kind === "business_update" ||
      item.kind === "follow_activity"
    ) {
      trackClientEvent({
        event: "business_update_opened",
        properties: {
          discovery_id: item.discoveryId ?? undefined,
          business_id: item.businessId ?? undefined,
          source: "activity_following",
        },
      });
    }
  }

  return (
    <div
      className={cn(
        "atlas-optical-center mx-auto w-full max-w-lg space-y-5",
        "pb-[calc(var(--chrome-height)+1.5rem)]",
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Activity
          </h1>
          <p className="text-sm text-muted-foreground">
            What’s new across saves, follows, quotes, and alerts.
          </p>
        </div>
        <Link
          href="/activity?tab=alerts&prefs=1"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border/60 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/50"
          aria-label="Notification preferences"
        >
          <Settings2 className="size-5" />
        </Link>
      </header>

      <ActivityTabs
        value={tab}
        unreadAlerts={unreadAlerts}
        onChange={setTab}
      />

      {showPrefs && tab === "alerts" ? (
        <section className="space-y-3 rounded-2xl border border-border/50 bg-surface/80 p-4">
          <h2 className="font-display text-base font-semibold">
            Notification preferences
          </h2>
          <NotificationPreferencesForm />
        </section>
      ) : null}

      {tab === "saved" ? (
        <ActivityCollectionsPromo
          collections={collections}
          onOpen={() =>
            trackClientEvent({
              event: "collection_opened",
              properties: { source: "activity_saved" },
            })
          }
        />
      ) : null}

      {loading ? (
        <ActivitySkeleton />
      ) : error ? (
        <ErrorState
          title="Activity isn’t loading right now"
          message="Give it another moment, then try again."
          onRetry={() => void load()}
        />
      ) : items.length === 0 ? (
        <ActivityEmptyState tab={tab} />
      ) : (
        <>
          <ActivityTimeline groups={groups} onOpen={trackOpen} />
          <div ref={sentinelRef} className="h-4" aria-hidden />
          {loadingMore ? <ActivitySkeleton rows={2} /> : null}
        </>
      )}
    </div>
  );
}
