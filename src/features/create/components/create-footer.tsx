"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CreateFooter({
  primaryLabel,
  onPrimary,
  primaryDisabled,
  primaryLoading,
  secondaryLabel = "Back",
  onSecondary,
  showSecondary = true,
}: {
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
  showSecondary?: boolean;
}) {
  return (
    <div className="flex gap-2">
      {showSecondary && onSecondary ? (
        <Button
          type="button"
          variant="outline"
          className="min-h-11 flex-1"
          onClick={onSecondary}
          disabled={primaryLoading}
        >
          <ArrowLeft className="size-4" />
          {secondaryLabel}
        </Button>
      ) : null}
      <Button
        type="button"
        className="min-h-11 flex-1"
        disabled={primaryDisabled || primaryLoading}
        onClick={onPrimary}
      >
        {primaryLoading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Working…
          </>
        ) : (
          primaryLabel
        )}
      </Button>
    </div>
  );
}
