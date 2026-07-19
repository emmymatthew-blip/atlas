import type { ServicePricingPresentation } from "./service-detail-utils";
import { cn } from "@/lib/utils";

type ServicePricingCardProps = {
  pricing: ServicePricingPresentation;
  className?: string;
};

export function ServicePricingCard({
  pricing,
  className,
}: ServicePricingCardProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[1.35rem] border border-border/50 bg-surface p-5 shadow-soft",
        className,
      )}
      aria-labelledby="service-pricing-heading"
    >
      <div
        className="pointer-events-none absolute -right-8 -top-10 size-36 rounded-full bg-primary/10 blur-2xl"
        aria-hidden
      />
      <p className="text-caption font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        Pricing
      </p>
      <h2
        id="service-pricing-heading"
        className="mt-2 font-display text-2xl font-bold tracking-tight text-primary md:text-3xl"
      >
        {pricing.headline}
      </h2>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">
        {pricing.body}
      </p>
    </section>
  );
}
