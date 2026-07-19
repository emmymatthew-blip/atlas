"use client";

import Link from "next/link";
import {
  Bell,
  ChevronRight,
  CircleHelp,
  Info,
  Lock,
  Palette,
  UserRound,
} from "lucide-react";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  {
    id: "account",
    label: "Account",
    description: "Name, photo, and identity",
    href: "/profile#settings",
    icon: UserRound,
  },
  {
    id: "privacy",
    label: "Privacy",
    description: "How you appear on Atlas",
    href: "/profile#settings",
    icon: Lock,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Alerts and preferences",
    href: "/activity?tab=alerts&prefs=1",
    icon: Bell,
  },
  {
    id: "help",
    label: "Help",
    description: "Get support",
    href: "/assistant",
    icon: CircleHelp,
  },
  {
    id: "about",
    label: "About Atlas",
    description: "Product and vision",
    href: "/",
    icon: Info,
  },
] as const;

type SettingsListProps = {
  className?: string;
};

export function SettingsList({ className }: SettingsListProps) {
  return (
    <section
      id="settings"
      className={cn("space-y-3 scroll-mt-24", className)}
      aria-labelledby="settings-heading"
    >
      <h2
        id="settings-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        Settings
      </h2>

      <ul className="overflow-hidden rounded-2xl border border-border/50 bg-surface/90">
        {LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id} className="border-b border-border/40 last:border-b-0">
              <Link
                href={item.href}
                className="flex min-h-14 items-center gap-3 px-4 py-3 outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/70 text-muted-foreground">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{item.label}</span>
                  <span className="block text-xs text-muted-foreground">
                    {item.description}
                  </span>
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}

        <li className="flex min-h-14 items-center gap-3 border-b border-border/40 px-4 py-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/70 text-muted-foreground">
            <Palette className="size-4" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">Appearance</span>
            <span className="block text-xs text-muted-foreground">
              Dark by default · switch to light anytime
            </span>
          </span>
          <ThemeToggle />
        </li>
      </ul>

      <div className="pt-2">
        <LogoutButton
          variant="ghost"
          className="min-h-11 w-full justify-center text-muted-foreground hover:text-destructive"
        />
      </div>
    </section>
  );
}
