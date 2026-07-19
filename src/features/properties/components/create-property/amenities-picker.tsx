"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { AMENITY_PRESETS } from "./constants";

type AmenitiesPickerProps = {
  value: string[];
  onChange: (amenities: string[]) => void;
};

export function AmenitiesPicker({ value, onChange }: AmenitiesPickerProps) {
  const [custom, setCustom] = useState("");

  function toggle(amenity: string) {
    if (value.includes(amenity)) {
      onChange(value.filter((item) => item !== amenity));
    } else {
      onChange([...value, amenity]);
    }
  }

  function addCustom() {
    const next = custom.trim();
    if (next.length < 2) return;
    if (!value.some((item) => item.toLowerCase() === next.toLowerCase())) {
      onChange([...value, next]);
    }
    setCustom("");
  }

  const extras = value.filter(
    (item) =>
      !AMENITY_PRESETS.some(
        (preset) => preset.toLowerCase() === item.toLowerCase(),
      ),
  );

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Select what this property offers. Buyers scan amenities first.
      </p>
      <div className="flex flex-wrap gap-2">
        {AMENITY_PRESETS.map((amenity) => {
          const selected = value.includes(amenity);
          return (
            <button
              key={amenity}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(amenity)}
              className={cn(
                "inline-flex min-h-10 items-center rounded-full border px-3.5 text-sm font-medium transition-colors",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                selected
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border/80 bg-card/30 text-muted-foreground hover:border-primary/35 hover:text-foreground",
              )}
            >
              {amenity}
            </button>
          );
        })}
        {extras.map((amenity) => (
          <button
            key={amenity}
            type="button"
            aria-pressed
            onClick={() => toggle(amenity)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-primary bg-primary/10 px-3.5 text-sm font-medium"
          >
            {amenity}
            <X className="size-3.5 opacity-70" />
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addCustom();
            }
          }}
          placeholder="Add a custom amenity…"
          className="h-11 rounded-xl"
        />
        <button
          type="button"
          onClick={addCustom}
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background",
            "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          )}
          aria-label="Add amenity"
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}
