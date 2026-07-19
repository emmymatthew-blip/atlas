import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FeedEmptyStateProps = {
  title?: string;
  description?: string;
};

export function FeedEmptyState({
  title = "Nothing to discover yet",
  description = "Be the first to share an opportunity — or check back as Atlas fills with what’s around you.",
}: FeedEmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 bg-background px-6 text-center">
      <div className="space-y-2">
        <h2 className="text-page text-foreground">{title}</h2>
        <p className="text-body max-w-sm text-muted-foreground">{description}</p>
      </div>
      <Link href="/create" className={cn(buttonVariants())}>
        Create a discovery
      </Link>
    </div>
  );
}
