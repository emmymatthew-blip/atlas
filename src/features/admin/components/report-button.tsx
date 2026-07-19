"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Flag } from "lucide-react";
import { getApiErrorMessage } from "@/services";

const REASONS = [
  { value: "SPAM", label: "Spam" },
  { value: "FRAUD", label: "Fraud" },
  { value: "SCAM", label: "Scam / fake listing" },
  { value: "INCORRECT_INFORMATION", label: "Wrong information" },
  { value: "INAPPROPRIATE_CONTENT", label: "Inappropriate content" },
] as const;

type ReportButtonProps = {
  targetType: "DISCOVERY" | "BUSINESS" | "USER";
  targetId: string;
  /** Controlled open state (e.g. from overflow menu) */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Hide the default trigger when controlled externally */
  hideTrigger?: boolean;
};

export function ReportButton({
  targetType,
  targetId,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: ReportButtonProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const [reason, setReason] = useState<(typeof REASONS)[number]["value"]>("SPAM");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      const response = await fetch("/api/v1/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType,
          targetId,
          reason,
          details: details.trim() || null,
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(
          getApiErrorMessage(payload, "Could not submit report. Please try again."),
        );
      }
      toast.success("Report submitted");
      setOpen(false);
      setDetails("");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit report. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    if (hideTrigger) return null;
    return (
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="min-h-11"
        onClick={() => setOpen(true)}
      >
        <Flag className="size-4" />
        Report
      </Button>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border/70 bg-surface p-4">
      <p className="text-sm font-medium">
        Report this {targetType.toLowerCase()}
      </p>
      <div className="flex flex-wrap gap-2">
        {REASONS.map((item) => (
          <Button
            key={item.value}
            type="button"
            size="sm"
            variant={reason === item.value ? "default" : "outline"}
            className="min-h-11"
            onClick={() => setReason(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        rows={2}
        placeholder="Optional details"
        className="min-h-20 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm"
      />
      <div className="flex gap-2">
        <Button
          type="button"
          className="min-h-11"
          disabled={loading}
          onClick={() => void submit()}
        >
          Submit
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="min-h-11"
          onClick={() => setOpen(false)}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
