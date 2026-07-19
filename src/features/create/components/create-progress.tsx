"use client";

import { cn } from "@/lib/utils";

type CreateProgressProps = {
  currentIndex: number;
  total: number;
  percent: number;
  remainingMinutes?: number;
  currentLabel?: string;
  className?: string;
};

/**
 * Premium progress: "STEP 2 OF 8" + bar + optional ETA.
 */
export function CreateProgress({
  currentIndex,
  total,
  percent,
  remainingMinutes,
  currentLabel,
  className,
}: CreateProgressProps) {
  const safeTotal = Math.max(total, 1);
  const safeCurrent = Math.min(Math.max(currentIndex, 1), safeTotal);

  return (
    <div
      className={cn("space-y-2", className)}
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Step ${safeCurrent} of ${safeTotal}, ${percent}% complete`}
    >
      <div className="flex items-center justify-between gap-3 text-xs">
        <p className="font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Step {safeCurrent} of {safeTotal}
        </p>
        <p className="tabular-nums text-muted-foreground">{percent}%</p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <p>{currentLabel ?? "Keep going"}</p>
        {remainingMinutes != null && remainingMinutes > 0 ? (
          <p>
            ~{remainingMinutes} minute{remainingMinutes === 1 ? "" : "s"}{" "}
            remaining
          </p>
        ) : (
          <p className="text-primary">Ready to review</p>
        )}
      </div>
    </div>
  );
}
