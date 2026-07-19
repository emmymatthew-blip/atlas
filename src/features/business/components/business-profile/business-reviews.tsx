import { MessageSquareQuote } from "lucide-react";
import { cn } from "@/lib/utils";

type BusinessReviewsFoundationProps = {
  className?: string;
};

/** Reviews foundation — elegant empty state until ratings ship. */
export function BusinessReviewsFoundation({
  className,
}: BusinessReviewsFoundationProps) {
  return (
    <section
      className={cn("space-y-3", className)}
      aria-labelledby="business-reviews-heading"
    >
      <h2
        id="business-reviews-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        Reviews
      </h2>
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/60 bg-surface/40 px-6 py-10 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-muted/70 text-muted-foreground">
          <MessageSquareQuote className="size-5" aria-hidden />
        </div>
        <div className="space-y-1">
          <p className="font-display text-base font-semibold">
            Reviews coming soon
          </p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Verified customer feedback will appear here to help you choose with
            confidence.
          </p>
        </div>
      </div>
    </section>
  );
}
