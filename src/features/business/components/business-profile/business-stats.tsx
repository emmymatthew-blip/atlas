import { cn } from "@/lib/utils";

export type BusinessStatItem = {
  key: string;
  label: string;
  value: string;
};

type BusinessStatsProps = {
  items: BusinessStatItem[];
  className?: string;
};

/** Compact stats row — omit zero/unavailable metrics before passing items. */
export function BusinessStats({ items, className }: BusinessStatsProps) {
  if (items.length === 0) return null;

  return (
    <section
      className={cn(
        "grid gap-2 rounded-2xl border border-border/50 bg-surface/80 p-1",
        items.length === 1 && "grid-cols-1",
        items.length === 2 && "grid-cols-2",
        items.length === 3 && "grid-cols-3",
        items.length >= 4 && "grid-cols-2 sm:grid-cols-4",
        className,
      )}
      aria-label="Business statistics"
    >
      {items.map((item) => (
        <div
          key={item.key}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-3 text-center"
        >
          <p className="font-display text-lg font-semibold tabular-nums tracking-tight text-foreground">
            {item.value}
          </p>
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {item.label}
          </p>
        </div>
      ))}
    </section>
  );
}
