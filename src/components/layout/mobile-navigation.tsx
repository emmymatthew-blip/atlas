"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Bell, Compass, Plus, Search, User } from "lucide-react";
import { navigationItems } from "@/config/navigation";
import { cn } from "@/lib/utils";

const icons = {
  compass: Compass,
  search: Search,
  plus: Plus,
  bell: Bell,
  user: User,
} as const;

export function MobileNavigation() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Primary"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 md:hidden"
      style={{
        paddingBottom: "max(var(--floating-nav-inset), env(safe-area-inset-bottom))",
        paddingLeft: "var(--floating-nav-inset)",
        paddingRight: "var(--floating-nav-inset)",
      }}
    >
      <ul
        className="pointer-events-auto atlas-glass mx-auto grid max-w-lg grid-cols-5 items-center gap-0.5 rounded-2xl border border-border/60 bg-surface/85 px-1.5 shadow-media"
        style={{ height: "var(--mobile-nav-height)" }}
      >
        {navigationItems.map((item) => {
          const Icon = icons[item.icon];
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const isCreate = item.href === "/create";

          return (
            <li key={item.href} className="flex h-full">
              <Link
                href={item.href}
                className={cn(
                  "atlas-press relative flex min-h-[var(--touch-min)] flex-1 flex-col items-center justify-center gap-0.5 outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                  active ? "text-primary" : "text-muted-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                {active && !isCreate ? (
                  <motion.span
                    layoutId="mobile-nav-active"
                    className="absolute inset-x-2 top-1.5 bottom-1.5 -z-10 rounded-xl bg-primary/15"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                ) : null}
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full transition-colors",
                    isCreate &&
                      "bg-primary text-primary-foreground shadow-[0_0_20px_rgba(255,55,95,0.45)]",
                  )}
                >
                  <Icon className="size-5" strokeWidth={active ? 2.4 : 2} />
                </span>
                <span
                  className={cn(
                    "text-[10px] font-semibold tracking-wide",
                    isCreate && "text-primary",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
