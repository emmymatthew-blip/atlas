import { MapPin, Star, CheckCircle2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export type ServiceQuickFactsData = {
  /** Average rating 0–5 — hide when null */
  rating?: number | null;
  /** Total reviews — hide when null */
  reviewCount?: number | null;
  /** Completed / fulfilled services — hide when null */
  completedServices?: number | null;
  /** Human response copy — hide when null/empty */
  responseLabel?: string | null;
  /** Location string — hide when null */
  locationLabel?: string | null;
};

type ServiceQuickFactsProps = {
  facts: ServiceQuickFactsData;
  className?: string;
};

/**
 * Compact trust strip under provider identity.
 * Metrics hide gracefully when data is unavailable (future analytics ready).
 */
export function ServiceQuickFacts({ facts, className }: ServiceQuickFactsProps) {
  const items: Array<{
    key: string;
    icon: typeof Star;
    label: string;
    sr?: string;
  }> = [];

  if (facts.rating != null && facts.rating > 0) {
    items.push({
      key: "rating",
      icon: Star,
      label: `${facts.rating.toFixed(1)}${
        facts.reviewCount != null ? ` · ${facts.reviewCount}` : ""
      }`,
      sr: `Rated ${facts.rating.toFixed(1)} out of 5${
        facts.reviewCount != null ? ` from ${facts.reviewCount} reviews` : ""
      }`,
    });
  }

  if (facts.completedServices != null && facts.completedServices > 0) {
    items.push({
      key: "completed",
      icon: CheckCircle2,
      label: `${facts.completedServices} completed`,
      sr: `${facts.completedServices} completed services`,
    });
  }

  if (facts.responseLabel?.trim()) {
    items.push({
      key: "response",
      icon: Zap,
      label: facts.responseLabel.trim(),
    });
  }

  if (facts.locationLabel?.trim()) {
    items.push({
      key: "location",
      icon: MapPin,
      label: facts.locationLabel.trim(),
    });
  }

  if (items.length === 0) return null;

  return (
    <section
      className={cn(
        "flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      aria-label="Quick facts"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.key}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/50 bg-surface/90 px-3 py-2 text-xs font-medium text-foreground shadow-soft"
          >
            <Icon
              className={cn(
                "size-3.5 shrink-0",
                item.key === "rating" ? "fill-premium text-premium" : "text-primary",
              )}
              aria-hidden
            />
            <span aria-hidden={Boolean(item.sr)}>{item.label}</span>
            {item.sr ? <span className="sr-only">{item.sr}</span> : null}
          </div>
        );
      })}
    </section>
  );
}
