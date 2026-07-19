import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
};

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-52 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border/80 bg-muted/25 px-6 py-12 text-center",
        className,
      )}
    >
      <h2 className="text-section text-foreground">{title}</h2>
      {description ? (
        <p className="text-body max-w-sm text-muted-foreground">{description}</p>
      ) : null}
      {actionLabel && onAction ? (
        <Button type="button" size="default" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
