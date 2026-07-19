"use client";

import {
  BadgeCheck,
  Clock3,
  FileText,
  Globe,
  MapPin,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type BusinessTrustItem = {
  id: string;
  title: string;
  body: string;
  icon: "verified" | "location" | "website" | "whatsapp" | "response" | "quote";
};

const ICONS: Record<BusinessTrustItem["icon"], LucideIcon> = {
  verified: BadgeCheck,
  location: MapPin,
  website: Globe,
  whatsapp: MessageCircle,
  response: Clock3,
  quote: FileText,
};

type BusinessTrustProps = {
  items: BusinessTrustItem[];
  className?: string;
};

export function BusinessTrust({ items, className }: BusinessTrustProps) {
  if (items.length === 0) return null;

  return (
    <section
      className={cn("space-y-3", className)}
      aria-labelledby="business-trust-heading"
    >
      <h2
        id="business-trust-heading"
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
