"use client";

import type { PersonalHubData } from "@/features/profile/types/hub";
import { ProfileHero } from "./profile-hero";
import { JourneyCard } from "./journey-card";
import { QuickStats } from "./quick-stats";
import { ActionCard } from "./action-card";
import { MySpaces } from "./my-spaces";
import { RecentActivityPreview } from "./recent-activity-preview";
import { CreatorPreview } from "./creator-preview";
import { BusinessPreview } from "./business-preview";
import { CollectionsPreview } from "./collections-preview";
import { SettingsList } from "./settings-list";
import { cn } from "@/lib/utils";

type PersonalHubProps = {
  data: PersonalHubData;
};

export function PersonalHub({ data }: PersonalHubProps) {
  return (
    <div
      className={cn(
        "atlas-optical-center mx-auto w-full max-w-lg space-y-8",
        "pb-[calc(var(--chrome-height)+1.5rem)]",
      )}
    >
      <ProfileHero identity={data.identity} />
      <JourneyCard journey={data.journey} />
      <QuickStats stats={data.stats} />
      <ActionCard actions={data.actions} />
      <MySpaces spaces={data.spaces} />
      <RecentActivityPreview items={data.recentActivity} />
      <CreatorPreview creator={data.creator} />
      <BusinessPreview businesses={data.businesses} />
      <CollectionsPreview collections={data.collections} />
      <SettingsList />
    </div>
  );
}
