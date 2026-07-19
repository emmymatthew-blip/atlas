"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { LoadingState, ErrorState } from "@/components/common";

type MonetizationData = {
  revenue: { mrrEstimate: number; currency: string; note: string };
  planCounts: Record<string, number>;
  activePromotions: number;
  subscriptions: Array<{
    id: string;
    plan: string;
    status: string;
    business: { id: string; name: string; slug: string };
  }>;
  recentPromotions: Array<{
    id: string;
    name: string;
    status: string;
    business: { name: string; slug: string };
    discovery: { title: string };
  }>;
};

export function AdminMonetizationDashboard() {
  const [data, setData] = useState<MonetizationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch("/api/v1/admin/monetization")
      .then((r) => r.json())
      .then((payload) => {
        if (!payload.success) {
          throw new Error(payload?.error?.message ?? "Admin access required");
        }
        setData(payload.data);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading monetization…" />;
  if (error || !data) {
    return (
      <ErrorState
        title="Monetization unavailable"
        message={error ?? "Could not load"}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-24">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-semibold">Monetization</h1>
          <p className="text-sm text-muted-foreground">
            Foundation metrics — billing not connected.
          </p>
        </div>
        <Link href="/admin" className="text-sm text-primary hover:underline">
          Back to admin
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric
          label="MRR (est.)"
          value={`${data.revenue.currency} ${data.revenue.mrrEstimate}`}
        />
        <Metric label="Active promos" value={String(data.activePromotions)} />
        <Metric label="Pro plans" value={String(data.planCounts.BUSINESS_PRO ?? 0)} />
        <Metric
          label="Enterprise"
          value={String(data.planCounts.ENTERPRISE ?? 0)}
        />
      </div>
      <p className="text-xs text-muted-foreground">{data.revenue.note}</p>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold">Plan mix</h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(data.planCounts).map(([plan, count]) => (
            <Badge key={plan} variant="outline">
              {plan}: {count}
            </Badge>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold">Subscriptions</h2>
        <ul className="space-y-2">
          {data.subscriptions.map((sub) => (
            <li
              key={sub.id}
              className="flex items-center justify-between rounded-xl border border-border/70 px-3 py-2 text-sm"
            >
              <span>
                {sub.business.name}{" "}
                <span className="text-muted-foreground">@{sub.business.slug}</span>
              </span>
              <Badge variant="secondary">{sub.plan}</Badge>
            </li>
          ))}
          {!data.subscriptions.length ? (
            <p className="text-sm text-muted-foreground">No subscriptions yet.</p>
          ) : null}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold">Active promotions</h2>
        <ul className="space-y-2">
          {data.recentPromotions.map((promo) => (
            <li
              key={promo.id}
              className="rounded-xl border border-border/70 px-3 py-2 text-sm"
            >
              <p className="font-medium">{promo.name}</p>
              <p className="text-xs text-muted-foreground">
                {promo.business.name} · {promo.discovery.title} · {promo.status}
              </p>
            </li>
          ))}
          {!data.recentPromotions.length ? (
            <p className="text-sm text-muted-foreground">No promotions yet.</p>
          ) : null}
        </ul>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/70 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-display text-lg font-semibold">{value}</p>
    </div>
  );
}
