"use client";

import { Button } from "@/components/ui/button";

export function CreateDraftBanner({
  label,
  onRestore,
  onDiscard,
}: {
  label: string | null;
  onRestore: () => void;
  onDiscard: () => void;
}) {
  if (!label) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-muted/30 px-3.5 py-2.5 text-sm">
      <p className="text-muted-foreground">
        Draft saved <span className="font-medium text-foreground">{label}</span>
      </p>
      <div className="flex gap-1.5">
        <Button type="button" size="sm" variant="outline" onClick={onRestore}>
          Restore
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDiscard}>
          Clear
        </Button>
      </div>
    </div>
  );
}
