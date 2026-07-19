"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/common";
import type { QuoteRequestWithRelations } from "@/features/quotes/types";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "incoming", label: "Incoming", statuses: ["REQUESTED", "VIEWED"] },
  { id: "pending", label: "Pending", statuses: ["VIEWED"] },
  { id: "sent", label: "Sent", statuses: ["QUOTE_SENT"] },
  {
    id: "completed",
    label: "Completed",
    statuses: ["CUSTOMER_ACCEPTED", "CUSTOMER_DECLINED", "COMPLETED"],
  },
] as const;

export function ProviderQuoteInbox({ businessId }: { businessId?: string }) {
  const [items, setItems] = useState<QuoteRequestWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] =
    useState<(typeof FILTERS)[number]["id"]>("all");
  const [metrics, setMetrics] = useState<{
    conversionRate: number;
    averageQuoteValue: number;
    averageResponseHours: number | null;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = businessId
        ? `?businessId=${encodeURIComponent(businessId)}`
        : "";
      const [inboxRes, metricsRes] = await Promise.all([
        fetch(`/api/v1/quotes/inbox${qs}`),
        fetch(`/api/v1/quotes/inbox${qs ? `${qs}&` : "?"}metrics=1`),
      ]);
      const inbox = await inboxRes.json();
      const metricsPayload = await metricsRes.json();
      if (!inboxRes.ok || !inbox.success) {
        throw new Error("unavailable");
      }
      setItems(inbox.data ?? []);
      if (metricsRes.ok && metricsPayload.success) {
        setMetrics(metricsPayload.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const def = FILTERS.find((f) => f.id === filter);
    if (!def || def.id === "all" || !("statuses" in def)) return items;
    return items.filter((item) =>
      (def.statuses as readonly string[]).includes(item.status),
    );
  }, [filter, items]);

  if (loading) return <LoadingState label="Loading quote inbox…" />;
  if (error) {
    return (
      <ErrorState
        title="Quotes aren’t available right now"
        message="Check your connection, then try again."
        onRetry={() => void load()}
      />
    );
  }

  return (
    <div className="space-y-4">
      {metrics ? (
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-border/70 p-3">
            <p className="text-xs text-muted-foreground">Conversion</p>
            <p className="font-display text-lg font-semibold">
              {Math.round(metrics.conversionRate * 100)}%
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 p-3">
            <p className="text-xs text-muted-foreground">Avg quote</p>
            <p className="font-display text-lg font-semibold">
              ₦{Math.round(metrics.averageQuoteValue).toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 p-3">
            <p className="text-xs text-muted-foreground">Avg response</p>
            <p className="font-display text-lg font-semibold">
              {metrics.averageResponseHours == null
                ? "—"
                : `${metrics.averageResponseHours.toFixed(1)}h`}
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`min-h-11 rounded-full border px-3 text-sm ${
              filter === f.id
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border/70 text-muted-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No quote requests"
          description="When customers request quotes on your services, they appear here."
        />
      ) : (
        <ul className="space-y-2">
          {filtered.map((item) => {
            const customerName =
              item.customer.profile?.displayName ||
              item.customer.username ||
              "Customer";
            return (
              <li key={item.id}>
                <Link
                  href={`/business/quotes/${item.id}`}
                  className="block rounded-2xl border border-border/70 bg-surface px-4 py-3 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-medium">{item.title}</p>
                      <p className="text-caption text-muted-foreground">
                        {customerName}
                        {item.discovery ? ` · ${item.discovery.title}` : ""}
                        {item.budgetLabel ? ` · ${item.budgetLabel}` : ""}
                        {item.locationText ? ` · ${item.locationText}` : ""}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {item.status.replaceAll("_", " ")}
                    </Badge>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
