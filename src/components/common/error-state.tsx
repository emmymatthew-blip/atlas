import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ErrorStateProps = {
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
};

const BAD_COPY =
  /something went wrong|failed to load|could not load|couldn't load|internal_error|prisma|undefined|econnrefused|stack trace|validation_error|not authorized|^unavailable$|^error$/i;

function gracefulTitle(title: string | undefined) {
  if (!title || BAD_COPY.test(title)) return "This isn’t loading right now";
  return title;
}

function gracefulMessage(message: string | undefined) {
  if (!message || BAD_COPY.test(message)) {
    return "Give it another moment, then try again.";
  }
  return message.trim();
}

/**
 * Graceful recovery UI — never surfaces raw/internal API errors to users.
 */
export function ErrorState({
  title,
  message,
  retryLabel = "Try again",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-border/50 bg-surface/50 px-6 py-12 text-center",
        className,
      )}
      role="status"
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground">
        <Compass className="size-5" aria-hidden />
      </div>
      <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
        {gracefulTitle(title)}
      </h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {gracefulMessage(message)}
      </p>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={onRetry}
        >
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
