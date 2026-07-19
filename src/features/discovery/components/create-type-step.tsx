"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  Home,
  Lightbulb,
  ListOrdered,
  Package,
  Percent,
  Sparkles,
  Star,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type CreateDiscoveryTypeValue =
  | "GUIDE"
  | "RECOMMENDATION"
  | "LIST"
  | "LOCAL_TIP"
  | "PRODUCT"
  | "SERVICE"
  | "DEAL"
  | "EVENT"
  | "BUSINESS"
  | "POST";

type TypeCard = {
  value: CreateDiscoveryTypeValue;
  label: string;
  description: string;
  helper?: string;
  icon: LucideIcon;
  /** When set, opens a dedicated premium create flow instead of wizard selection. */
  href?: string;
};

type TypeGroup = {
  id: string;
  title: string;
  blurb: string;
  options: TypeCard[];
};

const QUICK_CREATE = [
  {
    href: "/create/product",
    label: "Product",
    description: "Sell something with a dedicated product listing flow.",
    icon: Package,
  },
  {
    href: "/create/service",
    label: "Service",
    description: "Offer work with pricing, quotes, and portfolio photos.",
    icon: Wrench,
  },
  {
    href: "/create/deal",
    label: "Deal",
    description: "Publish a limited-time offer with expiry and pricing.",
    icon: Percent,
  },
  {
    href: "/create/event",
    label: "Event",
    description: "Publish dates, venue, and tickets in a guided event form.",
    icon: CalendarDays,
  },
  {
    href: "/create/job",
    label: "Job",
    description: "Post a role with employment details and salary context.",
    icon: Briefcase,
  },
  {
    href: "/create/property",
    label: "Property",
    description: "List a home or space with rooms, amenities, and pricing.",
    icon: Home,
  },
] as const;

/** Community / lighter types only — dedicated listing flows live in Quick Create. */
const TYPE_GROUPS: TypeGroup[] = [
  {
    id: "community-discovery",
    title: "Community & Discovery",
    blurb: "Help others explore places, picks, and local knowledge.",
    options: [
      {
        value: "GUIDE",
        label: "Guide",
        description:
          "A curated itinerary or themed roundup — best restaurants, weekend plans, or how-tos.",
        helper: "Ideal when you have several recommendations in one story.",
        icon: BookOpen,
      },
      {
        value: "RECOMMENDATION",
        label: "Recommendation",
        description:
          "One place, product, or experience you personally endorse and want others to try.",
        icon: Star,
      },
      {
        value: "LOCAL_TIP",
        label: "Local tip",
        description:
          "An insider tip from someone who knows the area — shortcuts, hidden gems, or timing advice.",
        icon: Lightbulb,
      },
      {
        value: "LIST",
        label: "List",
        description:
          "A numbered or ranked set of finds — top cafés, affordable stores, must-try services.",
        icon: ListOrdered,
      },
    ],
  },
  {
    id: "more-ways",
    title: "More ways to share",
    blurb: "Updates and open stories from your account.",
    options: [
      {
        value: "BUSINESS",
        label: "Business update",
        description:
          "News from your business — openings, announcements, or behind-the-scenes moments.",
        icon: Building2,
      },
      {
        value: "POST",
        label: "General discovery",
        description:
          "Anything worth sharing that doesn’t fit a narrower type — moments, finds, or open stories.",
        icon: Sparkles,
      },
    ],
  },
];

type CreateTypeStepProps = {
  selectedType: CreateDiscoveryTypeValue | "";
  onSelectType: (type: CreateDiscoveryTypeValue) => void;
};

export function CreateTypeStep({
  selectedType,
  onSelectType,
}: CreateTypeStepProps) {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h2 className="font-display text-[1.65rem] leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
          What would you like people to discover today?
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
          Choose the type that best describes what you&apos;re sharing. You can
          always refine the details in the next steps.
        </p>
      </header>

      <section aria-labelledby="quick-create-heading" className="space-y-3">
        <div className="space-y-1">
          <h3
            id="quick-create-heading"
            className="text-sm font-semibold tracking-tight"
          >
            Quick Create
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Dedicated creation experiences with richer fields for high-intent
            listings.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {QUICK_CREATE.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex min-h-29 flex-col gap-2 rounded-2xl border border-border/80 bg-card/40 p-3.5 text-left shadow-sm",
                  "transition-[border-color,background-color,box-shadow,transform] duration-200",
                  "hover:border-primary/45 hover:bg-primary/4 hover:shadow-md",
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                  "active:scale-[0.98] atlas-press",
                )}
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="pr-5">
                  <span className="block text-sm font-semibold tracking-tight">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground sm:text-xs">
                    {item.description}
                  </span>
                </span>
                <ArrowUpRight
                  className="absolute top-3.5 right-3 size-3.5 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100"
                  aria-hidden
                />
              </Link>
            );
          })}
        </div>
      </section>

      <Link
        href="/business/create"
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-border/80 bg-card/40 p-3.5 transition-colors",
          "hover:border-primary/45 hover:bg-primary/4",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Building2 className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">
            Create a business profile
          </span>
          <span className="block text-xs text-muted-foreground">
            Logo, cover, location, and WhatsApp — then attach listings.
          </span>
        </span>
        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
      </Link>

      <div className="flex items-center gap-3" aria-hidden>
        <div className="h-px flex-1 bg-border/70" />
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Or share with the community
        </span>
        <div className="h-px flex-1 bg-border/70" />
      </div>

      <div className="space-y-7" role="radiogroup" aria-label="Discovery type">
        {TYPE_GROUPS.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`${group.id}-heading`}
            className="space-y-3"
          >
            <div className="space-y-1 border-b border-border/60 pb-2.5">
              <h3
                id={`${group.id}-heading`}
                className="text-sm font-semibold tracking-tight"
              >
                {group.title}
              </h3>
              <p className="text-xs text-muted-foreground sm:text-sm">
                {group.blurb}
              </p>
            </div>

            <div className="grid gap-2.5">
              {group.options.map((option) => {
                const Icon = option.icon;
                const selected = selectedType === option.value;
                const cardClass = cn(
                  "group relative flex min-h-19 w-full items-start gap-3.5 rounded-2xl border px-3.5 py-3.5 text-left",
                  "transition-[border-color,background-color,box-shadow,transform] duration-200",
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                  "active:scale-[0.995]",
                  selected && !option.href
                    ? "border-primary bg-primary/[0.07] shadow-[0_8px_28px_-16px_rgba(0,0,0,0.55)] ring-1 ring-primary/25"
                    : "border-border/80 bg-card/30 hover:border-primary/35 hover:bg-muted/40 hover:shadow-sm",
                );

                const body = (
                  <>
                    <span
                      className={cn(
                        "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                        selected && !option.href
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/80 text-foreground/80 group-hover:bg-primary/10 group-hover:text-primary",
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>

                    <span className="min-w-0 flex-1 pr-7">
                      <span className="block text-sm font-semibold tracking-tight">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground sm:text-[0.8125rem]">
                        {option.description}
                      </span>
                      {option.helper ? (
                        <span className="mt-1.5 block text-[11px] leading-snug text-muted-foreground/80">
                          {option.helper}
                        </span>
                      ) : null}
                    </span>

                    {option.href ? (
                      <ArrowUpRight
                        className="absolute top-3.5 right-3.5 size-4 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100"
                        aria-hidden
                      />
                    ) : (
                      <span
                        className={cn(
                          "absolute top-3.5 right-3.5 flex size-5 items-center justify-center rounded-full border transition-all",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border/80 bg-background/50 text-transparent",
                        )}
                        aria-hidden
                      >
                        <Check className="size-3 stroke-[2.5]" />
                      </span>
                    )}
                  </>
                );

                if (option.href) {
                  return (
                    <Link
                      key={option.value}
                      href={option.href}
                      className={cardClass}
                    >
                      {body}
                    </Link>
                  );
                }

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onSelectType(option.value)}
                    className={cardClass}
                  >
                    {body}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
