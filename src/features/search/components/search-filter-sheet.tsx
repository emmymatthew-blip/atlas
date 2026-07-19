"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const TYPE_OPTIONS = [
  { value: "", label: "Any type" },
  { value: "PRODUCT", label: "Product" },
  { value: "SERVICE", label: "Service" },
  { value: "EVENT", label: "Event" },
  { value: "DEAL", label: "Deal" },
  { value: "JOB", label: "Job" },
  { value: "PROPERTY", label: "Property" },
  { value: "BUSINESS", label: "Business update" },
  { value: "POST", label: "Post" },
] as const;

const PRICE_PRESETS = [
  { id: "any", label: "Any price", min: undefined, max: undefined },
  { id: "under50", label: "Under ₦50k", min: 0, max: 50_000 },
  { id: "50to200", label: "₦50k – ₦200k", min: 50_000, max: 200_000 },
  { id: "200to1m", label: "₦200k – ₦1m", min: 200_000, max: 1_000_000 },
  { id: "over1m", label: "Above ₦1m", min: 1_000_000, max: undefined },
] as const;

const DATE_PRESETS = [
  { id: "any", label: "Anytime" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
] as const;

export type SearchFilterDraft = {
  type?: string;
  nearMe: boolean;
  minPrice?: number;
  maxPrice?: number;
  datePreset: "any" | "week" | "month";
};

type SearchFilterSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: SearchFilterDraft;
  locationLabel?: string | null;
  activeCount: number;
  onNearMe: () => void;
  onPickLocation: () => void;
  onClearLocation: () => void;
  onApply: (next: SearchFilterDraft) => void;
};

export function SearchFilterSheet({
  open,
  onOpenChange,
  value,
  locationLabel,
  activeCount,
  onNearMe,
  onPickLocation,
  onClearLocation,
  onApply,
}: SearchFilterSheetProps) {
  const [draft, setDraft] = useState<SearchFilterDraft>(value);

  // Sync when opening
  const handleOpenChange = (next: boolean) => {
    if (next) setDraft(value);
    onOpenChange(next);
  };

  const activePriceId = useMemo(() => {
    const match = PRICE_PRESETS.find(
      (preset) =>
        preset.min === draft.minPrice && preset.max === draft.maxPrice,
    );
    return match?.id ?? "any";
  }, [draft.maxPrice, draft.minPrice]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={cn(
          "relative size-12 shrink-0 rounded-2xl border-border/70",
          activeCount > 0 && "border-primary/50 bg-primary/10 text-foreground",
        )}
        onClick={() => handleOpenChange(true)}
        aria-label={
          activeCount > 0 ? `Filters, ${activeCount} active` : "Filters"
        }
      >
        <SlidersHorizontal className="size-5" />
        {activeCount > 0 ? (
          <span className="absolute right-1.5 top-1.5 inline-flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">
            {activeCount > 9 ? "9+" : activeCount}
          </span>
        ) : null}
      </Button>

      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent
          side="bottom"
          className="max-h-[85dvh] gap-0 overflow-y-auto pb-[calc(var(--chrome-height)+0.5rem)]"
        >
          <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-border" />
          <SheetHeader>
            <SheetTitle className="font-display text-xl">Filters</SheetTitle>
            <SheetDescription>
              Narrow results without cluttering your feed.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-6 px-4 pb-2">
            <section className="space-y-3">
              <Label className="text-sm font-medium">Type</Label>
              <div className="flex flex-wrap gap-2">
                {TYPE_OPTIONS.map((option) => {
                  const active = (draft.type ?? "") === option.value;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          type: option.value || undefined,
                        }))
                      }
                      className={cn(
                        "min-h-11 rounded-full border px-3.5 text-sm",
                        active
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border/70 text-muted-foreground",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3">
              <Label className="text-sm font-medium">Location</Label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onNearMe}
                  className={cn(
                    "min-h-11 rounded-full border px-3.5 text-sm",
                    draft.nearMe || value.nearMe
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border/70 text-muted-foreground",
                  )}
                >
                  Near me
                </button>
                <button
                  type="button"
                  onClick={onPickLocation}
                  className="min-h-11 rounded-full border border-border/70 px-3.5 text-sm text-muted-foreground"
                >
                  {locationLabel ? locationLabel : "Choose location"}
                </button>
                {locationLabel ? (
                  <button
                    type="button"
                    onClick={onClearLocation}
                    className="min-h-11 rounded-full border border-border/70 px-3.5 text-sm text-muted-foreground"
                  >
                    Clear
                  </button>
                ) : null}
              </div>
            </section>

            <section className="space-y-3">
              <Label className="text-sm font-medium">Price</Label>
              <div className="flex flex-wrap gap-2">
                {PRICE_PRESETS.map((preset) => {
                  const active = activePriceId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          minPrice: preset.min,
                          maxPrice: preset.max,
                        }))
                      }
                      className={cn(
                        "min-h-11 rounded-full border px-3.5 text-sm",
                        active
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border/70 text-muted-foreground",
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="min-price" className="text-xs text-muted-foreground">
                    Min (₦)
                  </Label>
                  <Input
                    id="min-price"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    className="min-h-11"
                    value={draft.minPrice ?? ""}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        minPrice:
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value),
                      }))
                    }
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="max-price" className="text-xs text-muted-foreground">
                    Max (₦)
                  </Label>
                  <Input
                    id="max-price"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    className="min-h-11"
                    value={draft.maxPrice ?? ""}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        maxPrice:
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value),
                      }))
                    }
                    placeholder="Any"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <Label className="text-sm font-medium">Date</Label>
              <div className="flex flex-wrap gap-2">
                {DATE_PRESETS.map((preset) => {
                  const active = draft.datePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          datePreset: preset.id,
                        }))
                      }
                      className={cn(
                        "min-h-11 rounded-full border px-3.5 text-sm",
                        active
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border/70 text-muted-foreground",
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                Date focuses event results when available.
              </p>
            </section>
          </div>

          <SheetFooter className="border-t border-border/60">
            <Button
              type="button"
              variant="ghost"
              className="min-h-11"
              onClick={() =>
                setDraft({
                  type: undefined,
                  nearMe: false,
                  minPrice: undefined,
                  maxPrice: undefined,
                  datePreset: "any",
                })
              }
            >
              Reset
            </Button>
            <Button
              type="button"
              className="min-h-11 flex-1"
              onClick={() => {
                onApply(draft);
                onOpenChange(false);
              }}
            >
              Show results
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}

export function countActiveFilters(input: {
  type?: string;
  nearMe?: boolean;
  location?: string | null;
  minPrice?: number;
  maxPrice?: number;
  datePreset?: string;
}) {
  let count = 0;
  if (input.type) count += 1;
  if (input.nearMe || input.location) count += 1;
  if (input.minPrice != null || input.maxPrice != null) count += 1;
  if (input.datePreset && input.datePreset !== "any") count += 1;
  return count;
}
