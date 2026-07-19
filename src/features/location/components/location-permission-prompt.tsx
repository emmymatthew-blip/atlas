"use client";

import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

type LocationPermissionPromptProps = {
  open: boolean;
  onAllow: () => void;
  onChooseManually: () => void;
  onSkip: () => void;
};

export function LocationPermissionPrompt({
  open,
  onAllow,
  onChooseManually,
  onSkip,
}: LocationPermissionPromptProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-x-0 bottom-20 z-40 px-4 md:bottom-6">
      <div className="mx-auto max-w-md rounded-2xl border border-border/70 bg-card/95 p-4 shadow-[var(--shadow-soft)] backdrop-blur">
        <div className="mb-3 flex items-start gap-3">
          <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary">
            <MapPin className="size-4" />
          </div>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold tracking-tight">
              Show discoveries near you
            </p>
            <p className="text-sm text-muted-foreground">
              Atlas uses your location to show relevant discoveries around you.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="button" className="flex-1" onClick={onAllow}>
            Allow location
          </Button>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={onChooseManually}
          >
            Choose manually
          </Button>
          <Button type="button" variant="ghost" onClick={onSkip}>
            Skip
          </Button>
        </div>
      </div>
    </div>
  );
}
