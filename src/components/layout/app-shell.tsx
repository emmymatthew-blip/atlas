"use client";

import { usePathname } from "next/navigation";
import { LayoutGroup } from "framer-motion";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { DesktopNavigation } from "@/components/layout/desktop-navigation";
import { PageContainer } from "@/components/layout/page-container";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isDiscover =
    pathname === "/discover" || pathname.startsWith("/discover/");

  return (
    <LayoutGroup id="atlas-shell">
      <div className="flex min-h-full bg-background">
        <DesktopNavigation />

        <div className="flex min-h-full min-w-0 flex-1 flex-col md:pl-[var(--sidebar-width)]">
          {/* Mobile uses bottom tab bar only — no top header chrome */}
          <PageContainer withMobileNav flush={isDiscover}>
            {children}
          </PageContainer>
          <MobileNavigation />
        </div>
      </div>
    </LayoutGroup>
  );
}
