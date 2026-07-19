import { cn } from "@/lib/utils";

type PageContainerProps = {
  children: React.ReactNode;
  className?: string;
  /** Extra bottom padding for floating mobile tab bar */
  withMobileNav?: boolean;
  /** Edge-to-edge content (discover feed) */
  flush?: boolean;
};

export function PageContainer({
  children,
  className,
  withMobileNav = false,
  flush = false,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "w-full flex-1",
        flush
          ? "max-w-none px-0 py-0"
          : "mx-auto max-w-6xl px-4 py-4 md:px-6 md:py-6",
        withMobileNav &&
          !flush &&
          "pb-[calc(var(--chrome-height)+0.75rem)] md:pb-6",
        className,
      )}
    >
      {children}
    </div>
  );
}
