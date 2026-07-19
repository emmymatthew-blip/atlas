"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ServiceAboutProps = {
  description: string | null;
  highlights?: string[];
  className?: string;
};

const COLLAPSE_AT = 320;

export function ServiceAbout({
  description,
  highlights = [],
  className,
}: ServiceAboutProps) {
  const [expanded, setExpanded] = useState(false);
  const text = description?.trim() ?? "";
  const needsCollapse = text.length > COLLAPSE_AT;
  const shown =
    !needsCollapse || expanded ? text : `${text.slice(0, COLLAPSE_AT).trimEnd()}…`;

  return (
    <section
      className={cn("space-y-4", className)}
      aria-labelledby="about-service-heading"
    >
      <h2
        id="about-service-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        About this service
      </h2>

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
      ) : (
        <p className="text-[15px] leading-7 text-muted-foreground">
          The provider hasn’t added a full description yet. Request a quote to
          share your needs and get a tailored proposal.
        </p>
      )}

      {highlights.length > 0 ? (
        <div className="space-y-2">
          <h3 className="font-display text-base font-semibold tracking-tight">
            What’s included
          </h3>
          <ul className="space-y-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[15px] leading-relaxed text-foreground/90"
              >
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
