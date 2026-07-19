"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackClientEvent } from "@/features/analytics";
import { getApiErrorMessage } from "@/services";

type LineItem = {
  label: string;
  description: string;
  amount: string;
  quantity: string;
};

type QuoteBuilderProps = {
  quoteRequestId: string;
  defaultTitle?: string;
};

export function QuoteBuilder({
  quoteRequestId,
  defaultTitle = "Professional service package",
}: QuoteBuilderProps) {
  const router = useRouter();
  const [title, setTitle] = useState(defaultTitle);
  const [description, setDescription] = useState("");
  const [discount, setDiscount] = useState("");
  const [notes, setNotes] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { label: "", description: "", amount: "", quantity: "1" },
  ]);
  const [sending, setSending] = useState(false);

  const subtotal = lineItems.reduce((sum, row) => {
    const amount = Number(row.amount) || 0;
    const qty = Number(row.quantity) || 1;
    return sum + amount * qty;
  }, 0);
  const discountValue = Number(discount) || 0;
  const total = Math.max(0, subtotal - discountValue);

  async function send() {
    if (title.trim().length < 3) {
      toast.error("Add a quote title.");
      return;
    }
    if (description.trim().length < 10) {
      toast.error("Add a description (10+ characters).");
      return;
    }
    if (total <= 0) {
      toast.error("Total must be greater than zero.");
      return;
    }

    setSending(true);
    try {
      const parsedLines = lineItems
        .filter((row) => row.label.trim() && row.amount)
        .map((row) => ({
          label: row.label.trim(),
          description: row.description.trim() || null,
          amount: Number(row.amount),
          quantity: Number(row.quantity) || 1,
        }));

      const res = await fetch(
        `/api/v1/quotes/requests/${quoteRequestId}/quotes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            subtotal,
            discount: discountValue || null,
            total,
            currency: "NGN",
            lineItems: parsedLines.length ? parsedLines : null,
            notes: notes.trim() || null,
            validUntil: validUntil
              ? new Date(validUntil).toISOString()
              : null,
          }),
        },
      );
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        throw new Error(getApiErrorMessage(payload, "Failed to send quote"));
      }

      trackClientEvent({
        event: "quote_sent",
        properties: {
          quote_request_id: quoteRequestId,
          amount: total,
        },
      });

      toast.success("Quote sent");
      router.push(`/business/quotes/${quoteRequestId}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Send failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border/70 bg-surface p-4">
      <div>
        <h3 className="font-display text-lg font-semibold">Quote builder</h3>
        <p className="text-sm text-muted-foreground">
          Build a clear professional proposal — packages, items, and total.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="qb-title">Quote title</Label>
        <Input
          id="qb-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Premium Wedding Package"
          className="min-h-11"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="qb-desc">Description</Label>
        <textarea
          id="qb-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Coverage, deliverables, what’s included…"
          className="min-h-[100px] w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Packages / items</Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              setLineItems((prev) => [
                ...prev,
                { label: "", description: "", amount: "", quantity: "1" },
              ])
            }
          >
            <Plus className="size-4" />
            Add
          </Button>
        </div>
        {lineItems.map((row, index) => (
          <div
            key={index}
            className="space-y-2 rounded-xl border border-border/60 p-3"
          >
            <Input
              value={row.label}
              onChange={(e) =>
                setLineItems((prev) =>
                  prev.map((item, i) =>
                    i === index ? { ...item, label: e.target.value } : item,
                  ),
                )
              }
              placeholder="Item / package name"
              className="min-h-11"
            />
            <Input
              value={row.description}
              onChange={(e) =>
                setLineItems((prev) =>
                  prev.map((item, i) =>
                    i === index
                      ? { ...item, description: e.target.value }
                      : item,
                  ),
                )
              }
              placeholder="Details (optional)"
              className="min-h-11"
            />
            <div className="flex gap-2">
              <Input
                type="number"
                value={row.quantity}
                onChange={(e) =>
                  setLineItems((prev) =>
                    prev.map((item, i) =>
                      i === index
                        ? { ...item, quantity: e.target.value }
                        : item,
                    ),
                  )
                }
                placeholder="Qty"
                className="min-h-11 w-24"
              />
              <Input
                type="number"
                value={row.amount}
                onChange={(e) =>
                  setLineItems((prev) =>
                    prev.map((item, i) =>
                      i === index ? { ...item, amount: e.target.value } : item,
                    ),
                  )
                }
                placeholder="Amount"
                className="min-h-11 flex-1"
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="min-h-11 min-w-11"
                onClick={() =>
                  setLineItems((prev) => prev.filter((_, i) => i !== index))
                }
                aria-label="Remove"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="qb-discount">Discount (optional)</Label>
          <Input
            id="qb-discount"
            type="number"
            min={0}
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="min-h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="qb-valid">Valid until</Label>
          <Input
            id="qb-valid"
            type="date"
            value={validUntil}
            onChange={(e) => setValidUntil(e.target.value)}
            className="min-h-11"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="qb-notes">Additional notes</Label>
        <textarea
          id="qb-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      </div>

      <div className="rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span>₦{subtotal.toLocaleString()}</span>
        </div>
        <div className="mt-1 flex justify-between font-display text-lg font-semibold text-primary">
          <span>Total</span>
          <span>₦{total.toLocaleString()}</span>
        </div>
      </div>

      <Button
        type="button"
        className="min-h-11 w-full"
        onClick={() => void send()}
        disabled={sending}
      >
        {sending ? <Loader2 className="size-4 animate-spin" /> : null}
        Send quote
      </Button>
    </div>
  );
}
