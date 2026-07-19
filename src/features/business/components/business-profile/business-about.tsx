"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BusinessAboutProps = {
  description: string | null;
  mission?: string | null;
  specialties?: string[];
  operatingArea?: string | null;
  className?: string;
};

const COLLAPSE_AT = 280;

export function BusinessAbout({
  description,
  mission = null,
  specialties = [],
  operatingArea,
  className,
}: BusinessAboutProps) {
  const [expanded, setExpanded] = useState(false);
  const text = description?.trim() ?? "";
  const needsCollapse = text.length > COLLAPSE_AT;
  const shown =
    !needsCollapse || expanded
      ? text
      : `${text.slice(0, COLLAPSE_AT).trimEnd()}…`;

  if (!text && !mission && specialties.length === 0 && !operatingArea) {
    return null;
  }

  return (
    <section
      className={cn("space-y-4", className)}
      aria-labelledby="about-business-heading"
    >
      <h2
        id="about-business-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        About
      </h2>

      {mission ? (
        <div className="space-y-1 rounded-2xl border border-border/50 bg-surface/80 p-4">
          <h3 className="text-sm font-semibold text-foreground">Mission</h3>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            {mission}
          </p>
        </div>
      ) : null}

      {text ? (
        <div className="space-y-2">
          <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground/90">
            {shown}
          </p>
          {needsCollapse ? (
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 -ml-3 gap-1 px-3 text-primary"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              {expanded ? "Show less" : "Read more"}
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  expanded && "rotate-180",
                )}
                aria-hidden
              />
            </Button>
          ) : null}
        </div>
      ) : null}

      {specialties.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">Specialties</h3>
          <ul className="flex flex-wrap gap-2">
            {specialties.map((item) => (
              <li
                key={item}
                className="rounded-full border border-border/50 bg-surface px-3 py-1.5 text-xs font-medium text-foreground"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {operatingArea ? (
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-foreground">
            Operating area
          </h3>
          <p className="text-sm text-muted-foreground">{operatingArea}</p>
        </div>
      ) : null}
    </section>
  );
}
