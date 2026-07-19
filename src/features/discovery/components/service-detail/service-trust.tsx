import {
  BadgeCheck,
  FileText,
  MapPin,
  Shield,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ServiceTrustItem = {
  id: string;
  title: string;
  body: string;
  icon: "verified" | "location" | "response" | "quote" | "shield";
};

const ICONS: Record<ServiceTrustItem["icon"], LucideIcon> = {
  verified: BadgeCheck,
  location: MapPin,
  response: Zap,
  quote: FileText,
  shield: Shield,
};

type ServiceTrustCardsProps = {
  items: ServiceTrustItem[];
  className?: string;
};

/**
 * Provider-focused trust cards. Extra ids (insurance, licenses, certifications)
 * can be appended later without changing layout.
 */
export function ServiceTrustCards({ items, className }: ServiceTrustCardsProps) {
  if (items.length === 0) return null;

  return (
    <section className={cn("space-y-3", className)} aria-labelledby="trust-heading">
      <h2
        id="trust-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        Trust & confidence
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <article
              key={item.id}
              className="rounded-2xl border border-border/50 bg-surface/90 p-4 shadow-soft"
            >
              <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden />
              </div>
              <h3 className="font-medium text-foreground">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
