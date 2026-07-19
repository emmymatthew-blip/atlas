"use client";

import Link from "next/link";
import {
  Briefcase,
  ChevronRight,
  FolderKanban,
  Sparkles,
  Activity,
} from "lucide-react";
import type { HubSpace } from "@/features/profile/types/hub";
import { cn } from "@/lib/utils";

const ICONS = {
  creator: Sparkles,
  business: Briefcase,
  collections: FolderKanban,
  activity: Activity,
} as const;

type MySpacesProps = {
  spaces: HubSpace[];
};

export function MySpaces({ spaces }: MySpacesProps) {
  return (
    <section className="space-y-3" aria-labelledby="my-spaces-heading">
      <h2
        id="my-spaces-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        My spaces
      </h2>
      <ul className="space-y-2.5">
        {spaces.map((space) => {
          const Icon = ICONS[space.id];
          return (
            <li key={space.id}>
              <Link
                href={space.href}
                className="flex min-h-[4.5rem] items-center gap-3 rounded-2xl border border-border/50 bg-surface/90 px-4 py-3 shadow-soft outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-[15px] font-semibold">
                      {space.title}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {space.status}
                    </span>
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {space.description}
                  </span>
                </span>
                <ChevronRight
                  className={cn("size-5 shrink-0 text-muted-foreground")}
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
