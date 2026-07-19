"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/common";

type PremiumData = {
  customerTrends: {
    views?: number;
    saves?: number;
    whatsappContacts?: number;
  } | null;
  audienceLocations: Array<{ label: string; count?: number }>;
  bestPerformingContent: Array<{ title: string; id?: string }>;
  growthRecommendations: string[];
  plan: string;
};

type PremiumInsightsPanelProps = {
  businessId: string;
};

export function PremiumInsightsPanel({ businessId }: PremiumInsightsPanelProps) {
  const [data, setData] = useState<PremiumData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void fetch(`/api/v1/businesses/${businessId}/monetization?view=premium`)
      .then((r) => r.json())
      .then((payload) => {
        if (!payload.success) {
          setError(payload?.error?.message ?? "Premium insights locked");
          setData(null);
          return;
        }
        setData(payload.data.premium);
        setError(null);
      })
      .catch(() => setError("Could not load premium insights"))
      .finally(() => setLoading(false));
  }, [businessId]);

  if (loading) return <LoadingState label="Loading premium insights…" />;

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Premium insights</p>
        <p className="mt-1">
          {error ?? "Upgrade to Business Pro for customer trends and growth tips."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border/70 p-4">
      <div className="flex items-center gap-2">
        <h2 className="font-display text-lg font-semibold">Premium insights</h2>
        <Badge variant="secondary">{data.plan}</Badge>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-xl bg-muted/50 p-2">
          <p className="font-semibold">{data.customerTrends?.views ?? 0}</p>
          <p className="text-muted-foreground">Views</p>
        </div>
        <div className="rounded-xl bg-muted/50 p-2">
          <p className="font-semibold">{data.customerTrends?.saves ?? 0}</p>
          <p className="text-muted-foreground">Saves</p>
        </div>
        <div className="rounded-xl bg-muted/50 p-2">
          <p className="font-semibold">
            {data.customerTrends?.whatsappContacts ?? 0}
          </p>
          <p className="text-muted-foreground">WhatsApp</p>
        </div>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Audience locations
        </p>
        <ul className="mt-1 space-y-1 text-sm">
          {data.audienceLocations.slice(0, 5).map((loc) => (
            <li key={loc.label}>
              {loc.label}
              {loc.count != null ? ` · ${loc.count}` : ""}
            </li>
          ))}
          {!data.audienceLocations.length ? (
            <li className="text-muted-foreground">Not enough data yet</li>
          ) : null}
        </ul>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Best performing
        </p>
        <ul className="mt-1 space-y-1 text-sm">
          {data.bestPerformingContent.slice(0, 5).map((item) => (
            <li key={item.id ?? item.title}>{item.title}</li>
          ))}
          {!data.bestPerformingContent.length ? (
            <li className="text-muted-foreground">Publish more to unlock this</li>
          ) : null}
        </ul>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Growth recommendations
        </p>
        <ul className="mt-1 list-inside list-disc text-sm">
          {data.growthRecommendations.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
