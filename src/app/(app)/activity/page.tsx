import { Suspense } from "react";
import { ActivityExperience } from "@/features/interactions/components/activity-experience";
import { LoadingState } from "@/components/common";

export const metadata = {
  title: "Activity",
};

export default function ActivityPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading activity…" />}>
      <ActivityExperience />
    </Suspense>
  );
}
