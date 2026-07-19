"use client";

import { Check, CircleAlert } from "lucide-react";
import type { CreateChecklistItem } from "@/features/create/lib/types";
import { cn } from "@/lib/utils";

export function CreateChecklist({
  items,
  title = "Listing checklist",
}: {
  items: CreateChecklistItem[];
  title?: string;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/20 p-3.5">
      <p className="text-sm font-semibold">{title}</p>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-2 text-sm">
            <span
              className={cn(
                "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                item.status === "ok" && "bg-primary/15 text-primary",
                item.status === "missing" && "bg-destructive/10 text-destructive",
                item.status === "recommend" && "bg-amber-500/15 text-amber-600",
              )}
            >
              {item.status === "ok" ? (
                <Check className="size-3" />
              ) : (
                <CircleAlert className="size-3" />
              )}
            </span>
            <span>
              <span className="font-medium">{item.label}</span>
              {item.hint ? (
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {item.hint}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
