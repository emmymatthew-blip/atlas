"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Bell, Compass, Plus, Search, User } from "lucide-react";
import { siteConfig } from "@/config/site";
import { navigationItems } from "@/config/navigation";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";

const icons = {
  compass: Compass,
  search: Search,
  plus: Plus,
  bell: Bell,
  user: User,
} as const;

export function DesktopNavigation() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Primary"
      className="fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-width)] flex-col border-r border-border/50 bg-background/90 backdrop-blur-xl md:flex"
    >
      <div className="flex h-[var(--nav-height)] items-center gap-2.5 px-4">
        <Link
          href="/discover"
          className="group flex min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-primary/50"
          aria-label={`${siteConfig.name} home`}
        >
          <span
            className="relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl text-sm font-bold tracking-tight text-primary-foreground shadow-soft transition-transform duration-[var(--motion-fast)] group-active:scale-95"
            style={{ backgroundImage: "var(--atlas-glow)" }}
          >
            <span className="relative font-display">A</span>
          </span>
          <span className="font-display truncate text-lg font-bold tracking-tight text-foreground">
            {siteConfig.name}
          </span>
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {navigationItems.map((item) => {
          const Icon = icons[item.icon];
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const isCreate = item.href === "/create";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "atlas-press relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-primary/50",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                isCreate && !active && "text-foreground",
              )}
              aria-current={active ? "page" : undefined}
            >
              {active ? (
                <motion.span
                  layoutId="desktop-nav-active"
                  className="absolute inset-0 -z-10 rounded-xl bg-primary/12"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              ) : null}
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg",
                  isCreate && "bg-primary text-primary-foreground shadow-[0_0_18px_rgba(255,55,95,0.4)]",
                  !isCreate && active && "text-primary",
                )}
              >
                <Icon className="size-4" strokeWidth={active ? 2.4 : 2} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border/40 p-3">
        <div className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5">
          <span className="text-caption text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
