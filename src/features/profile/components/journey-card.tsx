"use client";

import Link from "next/link";
import { Check, Circle } from "lucide-react";
import type { PersonalHubData } from "@/features/profile/types/hub";
import { cn } from "@/lib/utils";

type JourneyCardProps = {
  journey: PersonalHubData["journey"];
};

export function JourneyCard({ journey }: JourneyCardProps) {
  if (journey.percent >= 100) return null;

  return (
    <section
      className="space-y-4 rounded-2xl border border-border/50 bg-surface/90 p-4 shadow-soft"
      aria-labelledby="atlas-journey-heading"
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2
            id="atlas-journey-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            Atlas journey
          </h2>
          <p className="text-sm text-muted-foreground">
            Your progress on the platform
          </p>
        </div>
        <p className="font-display text-xl font-semibold tabular-nums text-primary">
          {journey.percent}%
        </p>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${journey.percent}%` }}
        />
      </div>

      <ul className="space-y-2.5">
        {journey.steps.map((step) => {
          const content = (
            <>
              <span
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                  step.done
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {step.done ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <Circle className="size-3.5" aria-hidden />
                )}
              </span>
              <span
                className={cn(
                  "text-sm leading-snug",
                  step.done
                    ? "text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {step.label}
              </span>
            </>
          );

          return (
            <li key={step.id}>
              {step.href && !step.done ? (
                <Link
                  href={step.href}
                  className="flex min-h-11 items-start gap-3 rounded-xl px-1 py-1.5 outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  {content}
                </Link>
              ) : (
                <div className="flex items-start gap-3 px-1 py-1.5">
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
