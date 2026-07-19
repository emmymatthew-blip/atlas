import { MessageSquareQuote } from "lucide-react";
import { cn } from "@/lib/utils";

export type ServiceReviewPreview = {
  id: string;
  rating: number;
  body: string;
  authorName: string;
  createdAt: string;
};

type ServiceReviewsFoundationProps = {
  /** Future: populated reviews. Empty array shows elegant empty state. */
  reviews?: ServiceReviewPreview[];
  averageRating?: number | null;
  className?: string;
};

/**
 * Reviews foundation — always present.
 * Plug real reviews into `reviews` when the rating system ships.
 */
export function ServiceReviewsFoundation({
  reviews = [],
  averageRating = null,
  className,
}: ServiceReviewsFoundationProps) {
  return (
    <section
      className={cn("space-y-3", className)}
      aria-labelledby="service-reviews-heading"
    >
      <div className="flex items-end justify-between gap-3">
        <h2
          id="service-reviews-heading"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Reviews
        </h2>
        {averageRating != null && reviews.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {averageRating.toFixed(1)} · {reviews.length} review
            {reviews.length === 1 ? "" : "s"}
          </p>
        ) : null}
      </div>

      {reviews.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/60 bg-surface/40 px-6 py-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-muted/70 text-muted-foreground">
            <MessageSquareQuote className="size-5" aria-hidden />
          </div>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold">
              Reviews coming soon
            </p>
            <p className="max-w-sm text-sm text-muted-foreground">
              After customers complete projects, verified feedback will appear
              here to help you book with confidence.
            </p>
          </div>
        </div>
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-2xl border border-border/50 bg-surface/90 p-4"
            >
              <p className="text-sm font-medium">
                {review.authorName} · {review.rating.toFixed(1)}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {review.body}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
