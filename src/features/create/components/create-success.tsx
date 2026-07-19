"use client";

import { Check, Copy, Loader2, Plus, Share2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { PublishStage } from "@/features/create/lib/types";
import { cn } from "@/lib/utils";

const STAGE_COPY: Record<Exclude<PublishStage, "idle" | "error" | "done">, string> = {
  uploading: "Uploading media…",
  saving: "Saving listing…",
  optimizing: "Optimizing discovery…",
  publishing: "Publishing…",
};

export function CreatePublishStages({ stage }: { stage: PublishStage }) {
  if (stage === "idle" || stage === "error") return null;
  const order = ["uploading", "saving", "optimizing", "publishing"] as const;
  const activeIndex =
    stage === "done"
      ? order.length
      : order.indexOf(stage as (typeof order)[number]);

  return (
    <div className="space-y-3 rounded-2xl border border-border/70 bg-card/40 p-4">
      <p className="text-sm font-semibold">Publishing your discovery</p>
      <ol className="space-y-2.5">
        {order.map((key, index) => {
          const done = index < activeIndex || stage === "done";
          const active = index === activeIndex && stage !== "done";
          return (
            <li key={key} className="flex items-center gap-3 text-sm">
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full border",
                  done && "border-primary bg-primary text-primary-foreground",
                  active && "border-primary text-primary",
                  !done && !active && "border-border text-muted-foreground",
                )}
              >
                {done ? (
                  <Check className="size-3.5" />
                ) : active ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <span className="size-1.5 rounded-full bg-current" />
                )}
              </span>
              <span className={cn(active && "font-medium")}>
                {STAGE_COPY[key]}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function CreateSuccess({
  title = "You're live on Atlas",
  description = "People nearby can discover your listing in the feed and search.",
  viewHref,
  createAnotherHref,
  shareUrl,
}: {
  title?: string;
  description?: string;
  viewHref: string;
  createAnotherHref: string;
  shareUrl?: string;
}) {
  const [copied, setCopied] = useState(false);
  const link =
    shareUrl ??
    (typeof window !== "undefined"
      ? new URL(viewHref, window.location.origin).toString()
      : viewHref);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: link });
        return;
      } catch {
        // fall through
      }
    }
    await copyLink();
  }

  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary">
        <Check className="size-8" strokeWidth={2.5} />
      </div>
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid gap-2">
        <Button
          type="button"
          className="min-h-11"
          onClick={() => {
            window.location.href = viewHref;
          }}
        >
          View discovery
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={() => void share()}
        >
          <Share2 className="size-4" />
          Share
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="min-h-11"
          onClick={() => void copyLink()}
        >
          <Copy className="size-4" />
          {copied ? "Link copied" : "Copy link"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="min-h-11"
          onClick={() => {
            window.location.href = createAnotherHref;
          }}
        >
          <Plus className="size-4" />
          Create another
        </Button>
      </div>
    </div>
  );
}
