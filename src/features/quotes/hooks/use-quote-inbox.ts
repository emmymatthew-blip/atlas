"use client";

import { useCallback, useEffect, useState } from "react";

import type { QuoteRequestWithRelations } from "@/features/quotes/types";

type Metrics = {
  conversionRate: number;
  averageQuoteValue: number;
  averageResponseHours: number | null;
  requestCount?: number;
  quotesSent?: number;
  accepted?: number;
};

type InboxResponse = {
  success?: boolean;
  data?: QuoteRequestWithRelations[];
  error?: { message?: string };
};

type MetricsResponse = {
  success?: boolean;
  data?: Metrics;
};

/**
 * Thin client hook for provider quote inbox. Prefer server components +
 * quoteService for mutations; this is for dashboard refresh patterns.
 */
export function useQuoteInbox(businessId?: string) {
  const [data, setData] = useState<QuoteRequestWithRelations[]>([]);
  const [metrics, setMetrics] = useState<Metrics | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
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
      const inbox = (await inboxRes.json()) as InboxResponse;
      const metricsPayload = (await metricsRes.json()) as MetricsResponse;
      if (!inboxRes.ok || !inbox.success) {
        throw new Error(inbox.error?.message ?? "Failed to load inbox");
      }
      setData(inbox.data ?? []);
      if (metricsRes.ok && metricsPayload.success) {
        setMetrics(metricsPayload.data);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load inbox");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, metrics, loading, error, reload };
}
