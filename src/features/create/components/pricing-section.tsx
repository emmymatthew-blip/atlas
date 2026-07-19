"use client";

import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";

export type PricingOptionCard = {
  value: string;
  label: string;
  description: string;
  example?: string;
  icon: React.ComponentType<{ className?: string }>;
};

/**
 * Reusable pricing radio cards + optional amount inputs.
 */
export function PricingSection({
  options,
  value,
  onChange,
  amountLabel,
  amountValue,
  onAmountChange,
  amountVisible,
  startingLabel,
  startingValue,
  onStartingChange,
  startingVisible,
  children,
}: {
  options: PricingOptionCard[];
  value: string;
  onChange: (value: string) => void;
  amountLabel?: string;
  amountValue?: string;
  onAmountChange?: (value: string) => void;
  amountVisible?: boolean;
  startingLabel?: string;
  startingValue?: string;
  onStartingChange?: (value: string) => void;
  startingVisible?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Pricing type" className="grid gap-2.5">
        {options.map((option) => {
          const Icon = option.icon;
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={cn(
                "flex min-h-16 items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all",
                selected
                  ? "border-primary bg-primary/[0.07] ring-1 ring-primary/25"
                  : "border-border/80 hover:border-primary/35 hover:bg-muted/40",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted",
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1 pr-6">
                <span className="block text-sm font-semibold">
                  {option.label}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {option.description}
                </span>
                {option.example ? (
                  <span className="mt-1 block text-[11px] text-muted-foreground/80">
                    {option.example}
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  "mt-1 flex size-5 items-center justify-center rounded-full border",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border",
                )}
              >
                {selected ? <Check className="size-3" /> : null}
              </span>
            </button>
          );
        })}
      </div>

      {amountVisible && onAmountChange ? (
        <div className="space-y-2">
          <Label htmlFor="create-price">{amountLabel ?? "Price (NGN)"}</Label>
          <Input
            id="create-price"
            inputMode="decimal"
            value={amountValue ?? ""}
            onChange={(e) =>
              onAmountChange(e.target.value.replace(/[^\d.]/g, ""))
            }
            placeholder="150000"
            className="h-11 rounded-xl tabular-nums"
          />
          {amountValue ? (
            <p className="text-xs font-medium">
              Shows as {formatPrice(amountValue, "NGN")}
            </p>
          ) : null}
        </div>
      ) : null}

      {startingVisible && onStartingChange ? (
        <div className="space-y-2">
          <Label htmlFor="create-starting">
            {startingLabel ?? "Starting price (NGN)"}
          </Label>
          <Input
            id="create-starting"
            inputMode="decimal"
            value={startingValue ?? ""}
            onChange={(e) =>
              onStartingChange(e.target.value.replace(/[^\d.]/g, ""))
            }
            placeholder="300000"
            className="h-11 rounded-xl tabular-nums"
          />
          {startingValue ? (
            <p className="text-xs font-medium">
              Shows as from {formatPrice(startingValue, "NGN")}
            </p>
          ) : null}
        </div>
      ) : null}

      {children}
    </div>
  );
}
