"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type NumberStepperProps = {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
};

export function NumberStepper({
  id,
  label,
  value,
  onChange,
  min = 0,
  max = 20,
  className,
}: NumberStepperProps) {
  function bump(delta: number) {
    onChange(Math.min(max, Math.max(min, value + delta)));
  }

  return (
    <div className={cn("space-y-2", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card/40 p-2">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => bump(-1)}
          className={cn(
            "flex size-11 items-center justify-center rounded-xl border border-border/80 bg-background transition-colors",
            "hover:bg-muted disabled:pointer-events-none disabled:opacity-40",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          )}
        >
          <Minus className="size-4" />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (!Number.isFinite(next)) return;
            onChange(Math.min(max, Math.max(min, Math.round(next))));
          }}
          className="h-11 min-w-0 flex-1 bg-transparent text-center text-lg font-semibold tabular-nums outline-none"
        />
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => bump(1)}
          className={cn(
            "flex size-11 items-center justify-center rounded-xl border border-border/80 bg-background transition-colors",
            "hover:bg-muted disabled:pointer-events-none disabled:opacity-40",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          )}
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}
