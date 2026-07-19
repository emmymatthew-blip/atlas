import { cn } from "@/lib/utils";

const sizes = {
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
} as const;

type CenterColumnProps = {
  children: React.ReactNode;
  className?: string;
  size?: keyof typeof sizes;
};

/**
 * Narrow content column centered in the viewport on desktop
 * (compensates for the fixed sidebar).
 */
export function CenterColumn({
  children,
  className,
  size = "md",
}: CenterColumnProps) {
  return (
    <div
      className={cn(
        "atlas-optical-center mx-auto w-full",
        sizes[size],
        className,
      )}
    >
      {children}
    </div>
  );
}
