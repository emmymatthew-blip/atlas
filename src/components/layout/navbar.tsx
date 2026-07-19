import Link from "next/link";
import { siteConfig } from "@/config/site";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";

type NavbarProps = {
  className?: string;
  showThemeToggle?: boolean;
  /** Immersive feed: transparent bar over media */
  transparent?: boolean;
};

export function Navbar({
  className,
  showThemeToggle = true,
  transparent = false,
}: NavbarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40",
        transparent
          ? "border-transparent bg-transparent"
          : "border-b border-border/40 bg-background/75 backdrop-blur-xl",
        className,
      )}
      style={{ height: "var(--nav-height)" }}
    >
      <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between px-4 md:px-6">
        <Link
          href="/discover"
          className="group flex min-h-[var(--touch-min)] items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-primary/50"
          aria-label={`${siteConfig.name} home`}
        >
          <span
            className="relative inline-flex size-9 items-center justify-center overflow-hidden rounded-xl text-sm font-bold tracking-tight text-primary-foreground shadow-soft transition-transform duration-[var(--motion-fast)] group-active:scale-95"
            style={{ backgroundImage: "var(--atlas-glow)" }}
          >
            <span className="relative font-display">A</span>
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-foreground">
            {siteConfig.name}
          </span>
        </Link>
        {showThemeToggle ? <ThemeToggle /> : null}
      </div>
    </header>
  );
}
