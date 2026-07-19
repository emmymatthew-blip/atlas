"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import type { PersonalHubData } from "@/features/profile/types/hub";
import { cn } from "@/lib/utils";

type ProfileHeroProps = {
  identity: PersonalHubData["identity"];
};

function formatJoined(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

export function ProfileHero({ identity }: ProfileHeroProps) {
  const joined = formatJoined(identity.joinedAt);

  return (
    <header className="space-y-5">
      <div className="flex items-start gap-4">
        <Avatar className="size-20 border border-border/50 shadow-media md:size-24">
          {identity.avatarUrl ? (
            <AvatarImage src={identity.avatarUrl} alt="" />
          ) : null}
          <AvatarFallback className="font-display text-2xl font-semibold">
            {identity.displayName.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-2 pt-1">
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-semibold tracking-tight md:text-[1.75rem]">
              {identity.displayName}
            </h1>
            <p className="text-sm text-muted-foreground">{identity.role}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {joined ? <span>Joined {joined}</span> : null}
            <span>{identity.profileCompletion}% profile complete</span>
          </div>
          <Link
            href={identity.editHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "min-h-11 px-4",
            )}
          >
            Edit profile
          </Link>
        </div>
      </div>
    </header>
  );
}
