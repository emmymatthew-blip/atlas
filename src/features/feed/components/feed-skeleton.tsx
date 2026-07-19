import { Skeleton } from "@/components/ui/skeleton";

export function FeedSkeleton() {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-background"
      aria-busy="true"
      aria-label="Loading discoveries"
    >
      <Skeleton className="absolute inset-0 rounded-none bg-muted" />
      <div className="absolute inset-x-0 bottom-0 space-y-3 bg-linear-to-t from-background via-background/80 to-transparent p-4 pb-8 pt-20">
        <Skeleton className="h-3 w-1/3 rounded-md bg-muted-foreground/20" />
        <Skeleton className="h-7 w-2/3 rounded-md bg-muted-foreground/25" />
        <Skeleton className="h-10 w-full rounded-md bg-muted-foreground/15" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-11 w-28 rounded-full bg-primary/30" />
          <div className="ml-auto flex flex-col gap-2">
            <Skeleton className="size-11 rounded-full bg-muted-foreground/20" />
            <Skeleton className="size-11 rounded-full bg-muted-foreground/20" />
          </div>
        </div>
      </div>
    </div>
  );
}
