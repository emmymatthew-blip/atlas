"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/common";
import { formatPrice } from "@/lib/format";
import { trackClientEvent } from "@/features/analytics";
import type { QuoteRequestWithRelations } from "@/features/quotes/types";
import { cn } from "@/lib/utils";
import { getApiErrorMessage } from "@/services";

type QuoteRequestDetailProps = {
  requestId: string;
  mode: "customer" | "provider";
};

function buildWhatsAppUrl(phone: string, text: string) {
  const digits = phone.replace(/[^\d+]/g, "").replace("+", "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function QuoteRequestDetail({
  requestId,
  mode,
}: QuoteRequestDetailProps) {
  const [data, setData] = useState<QuoteRequestWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const mark = mode === "provider" ? "?markViewed=1" : "";
      const res = await fetch(`/api/v1/quotes/requests/${requestId}${mark}`);
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        throw new Error(getApiErrorMessage(payload, "Failed to load"));
      }
      setData(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [requestId, mode]);

  useEffect(() => {
    void load();
  }, [load]);

  async function accept(quoteId: string) {
    setActing(quoteId);
    try {
      const res = await fetch(`/api/v1/quotes/${quoteId}/accept`, {
        method: "POST",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        throw new Error(getApiErrorMessage(payload, "Accept failed"));
      }
      trackClientEvent({
        event: "quote_accepted",
        properties: {
          quote_id: quoteId,
          quote_request_id: requestId,
          business_id: payload.data.businessId ?? undefined,
        },
      });
      toast.success("Quote accepted");
      setData(payload.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Accept failed");
    } finally {
      setActing(null);
    }
  }

  async function decline(quoteId: string) {
    setActing(quoteId);
    try {
      const res = await fetch(`/api/v1/quotes/${quoteId}/decline`, {
        method: "POST",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        throw new Error(getApiErrorMessage(payload, "Decline failed"));
      }
      trackClientEvent({
        event: "quote_declined",
        properties: {
          quote_id: quoteId,
          quote_request_id: requestId,
        },
      });
      toast.success("Quote declined");
      setData(payload.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Decline failed");
    } finally {
      setActing(null);
    }
  }

  if (loading) return <LoadingState label="Loading quote…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!data) {
    return (
      <EmptyState
        title="Not found"
        description="This quote request may have been removed."
      />
    );
  }

  const customerName =
    data.customer.profile?.displayName ||
    data.customer.username ||
    "Customer";
  const accepted = data.status === "CUSTOMER_ACCEPTED";
  const whatsapp = data.business?.whatsapp;
  const latestAccepted = data.quotes.find((q) => q.status === "ACCEPTED");

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{data.status.replaceAll("_", " ")}</Badge>
          {data.serviceCategory ? (
            <Badge variant="outline">{data.serviceCategory.name}</Badge>
          ) : null}
        </div>
        <h1 className="font-display text-2xl font-semibold">{data.title}</h1>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
          {data.description}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted-foreground">
          {mode === "provider" ? <span>From {customerName}</span> : null}
          {mode === "customer" && data.business ? (
            <Link
              href={`/business/${data.business.slug}`}
              className="text-primary hover:underline"
            >
              {data.business.name}
            </Link>
          ) : null}
          <Link
            href={`/discoveries/${data.discoveryId}`}
            className="hover:underline"
          >
            {data.discovery.title}
          </Link>
          {data.budgetLabel ? <span>{data.budgetLabel}</span> : null}
          {data.locationText ? <span>{data.locationText}</span> : null}
        </div>
      </div>

      {data.answers.length > 0 ? (
        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Requirements</h2>
          <ul className="space-y-2">
            {data.answers.map((ans) => (
              <li
                key={ans.id}
                className="rounded-xl border border-border/70 px-3 py-2 text-sm"
              >
                <p className="text-caption text-muted-foreground">
                  {ans.questionLabel}
                </p>
                <p className="mt-0.5">{ans.answer}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {data.attachments.length > 0 ? (
        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">References</h2>
          <ul className="grid grid-cols-3 gap-2">
            {data.attachments.map((file) => (
              <li key={file.id}>
                <a
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block overflow-hidden rounded-xl border border-border/60"
                >
                  {file.type === "IMAGE" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={file.thumbnailUrl || file.url}
                      alt={file.fileName ?? "Reference"}
                      className="aspect-square w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-square items-center justify-center bg-muted p-2 text-center text-xs">
                      {file.fileName ?? "Document"}
                    </div>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold">Quotes</h2>
          {mode === "provider" &&
          data.status !== "CUSTOMER_ACCEPTED" &&
          data.status !== "EXPIRED" &&
          data.status !== "COMPLETED" ? (
            <Link
              href={`/business/quotes/${data.id}/create`}
              className={cn(buttonVariants({ size: "sm" }), "min-h-11")}
            >
              Create quote
            </Link>
          ) : null}
        </div>

        {data.quotes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {mode === "provider"
              ? "No quote sent yet — create a professional proposal."
              : "Waiting for the provider to respond."}
          </p>
        ) : (
          <ul className="space-y-3">
            {data.quotes.map((quote) => (
              <li
                key={quote.id}
                className="rounded-2xl border border-border/70 bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{quote.title}</p>
                    <p className="font-display text-xl font-semibold text-primary">
                      {formatPrice(quote.total, quote.currency)}
                    </p>
                    <Badge variant="outline" className="mt-1">
                      {quote.status}
                    </Badge>
                  </div>
                  {mode === "customer" && quote.status === "SENT" ? (
                    <div className="flex flex-col gap-2">
                      <Button
                        size="sm"
                        disabled={acting === quote.id}
                        onClick={() => void accept(quote.id)}
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={acting === quote.id}
                        onClick={() => void decline(quote.id)}
                      >
                        Decline
                      </Button>
                    </div>
                  ) : null}
                </div>
                <p className="mt-3 text-sm whitespace-pre-wrap text-muted-foreground">
                  {quote.description}
                </p>
                {quote.notes ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Notes: {quote.notes}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {mode === "customer" && accepted && whatsapp ? (
        <a
          href={buildWhatsAppUrl(
            whatsapp,
            `Hi! I accepted your Atlas quote for “${latestAccepted?.title ?? data.title}”.`,
          )}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 items-center justify-center rounded-xl bg-[#25D366] px-4 font-medium text-white"
        >
          Continue on WhatsApp
        </a>
      ) : null}

      {mode === "customer" && whatsapp && !accepted ? (
        <a
          href={buildWhatsAppUrl(
            whatsapp,
            `Hi! I'm following up on my Atlas quote request for “${data.discovery.title}”.`,
          )}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-medium"
        >
          Contact Provider
        </a>
      ) : null}
    </div>
  );
}
