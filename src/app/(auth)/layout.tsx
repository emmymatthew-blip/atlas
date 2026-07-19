import Link from "next/link";
import { siteConfig } from "@/config/site";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-full flex-col overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_55%),radial-gradient(ellipse_at_bottom_right,color-mix(in_oklab,var(--muted)_55%,transparent),transparent_50%)]"
      />
      <header className="relative z-10 flex h-14 items-center justify-between px-4 md:px-6">
        <Link
          href="/discover"
          className="font-display text-lg font-semibold tracking-tight transition-opacity hover:opacity-80"
        >
          {siteConfig.name}
        </Link>
        <ThemeToggle />
      </header>
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="mb-8 w-full max-w-md text-center">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Discovery first
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-[2rem]">
            {siteConfig.name}
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Publish, save, and explore what’s around you.
          </p>
        </div>
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
