"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Briefcase,
  Clock3,
  MapPin,
  MoreHorizontal,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatJoinedLabel } from "./service-detail-utils";
import { cn } from "@/lib/utils";

type ServiceProviderIdentityProps = {
  name: string;
  href: string | null;
  avatarUrl: string | null;
  verified: boolean;
  categoryName: string | null;
  locationLabel: string | null;
  joinedAt: Date | string | null;
  responseExpectation: string;
  onReport: () => void;
  onProfileOpen?: () => void;
  className?: string;
};

export function ServiceProviderIdentity({
  name,
  href,
  avatarUrl,
  verified,
  categoryName,
  locationLabel,
  joinedAt,
  responseExpectation,
  onReport,
  onProfileOpen,
  className,
}: ServiceProviderIdentityProps) {
  const joinedLabel = formatJoinedLabel(joinedAt);

  const body = (
    <>
      <Avatar className="size-16 border border-border/50 shadow-soft">
        {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
        <AvatarFallback className="font-display text-lg font-semibold">
          {name.slice(0, 1).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 truncate font-display text-xl font-semibold tracking-tight">
            {name}
            {verified ? (
              <BadgeCheck
                className="size-5 shrink-0 text-premium"
                aria-label="Verified provider"
              />
            ) : null}
          </p>
          <p className="text-sm text-muted-foreground">
            {[categoryName, "Service business"].filter(Boolean).join(" · ")}
          </p>
        </div>
        <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
          {locationLabel ? (
            <li className="flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden />
              <span className="truncate">{locationLabel}</span>
            </li>
          ) : null}
          <li className="flex items-center gap-1.5">
            <Clock3 className="size-3.5 shrink-0 text-primary" aria-hidden />
            <span>{responseExpectation}</span>
          </li>
          {joinedLabel ? (
            <li className="flex items-center gap-1.5">
              <Briefcase className="size-3.5 shrink-0 text-primary" aria-hidden />
              <span>Joined {joinedLabel}</span>
            </li>
          ) : null}
        </ul>
      </div>
    </>
  );

  return (
    <section
      className={cn("flex items-start justify-between gap-3", className)}
      aria-label="Service provider"
    >
      {href ? (
        <Link
          href={href}
          onClick={onProfileOpen}
          className="flex min-w-0 flex-1 items-start gap-4 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          {body}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 items-start gap-4">{body}</div>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/50">
          <MoreHorizontal className="size-5" />
          <span className="sr-only">More actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem
            className="min-h-11 cursor-pointer"
            onClick={onReport}
          >
            Report
          </DropdownMenuItem>
          {href ? (
            <DropdownMenuItem
              className="min-h-11 cursor-pointer"
              onClick={() => {
                onProfileOpen?.();
                window.location.href = href;
              }}
            >
              View profile
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </section>
  );
}
