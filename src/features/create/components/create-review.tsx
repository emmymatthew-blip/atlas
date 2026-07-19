"use client";

import type { DiscoveryCardData } from "@/features/discovery/types/discovery";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import { CreateSectionCard } from "@/features/create/components/section-card";
import { CreateChecklist } from "@/features/create/components/create-checklist";
import { CreateFooter } from "@/features/create/components/create-footer";
import type { CreateChecklistItem } from "@/features/create/lib/types";

export function CreatePreviewCard({
  discovery,
  summary,
}: {
  discovery: DiscoveryCardData;
  summary?: React.ReactNode;
}) {
  return (
    <CreateSectionCard title="Live preview">
      <DiscoveryCardFrame size="preview" discovery={discovery} />
      {summary ? (
        <div className="rounded-2xl border border-border/70 bg-muted/20 p-3 text-sm">
          {summary}
        </div>
      ) : null}
    </CreateSectionCard>
  );
}

export function CreateReview({
  eyebrow,
  title = "Review before publish",
  description = "This is how people will discover your listing on Atlas.",
  discovery,
  summary,
  checklist,
  onEdit,
  onPublish,
  publishing,
  canPublish,
  publishLabel = "Publish",
  editLabel = "Edit",
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  discovery: DiscoveryCardData;
  summary?: React.ReactNode;
  checklist: CreateChecklistItem[];
  onEdit: () => void;
  onPublish: () => void;
  publishing?: boolean;
  canPublish: boolean;
  publishLabel?: string;
  editLabel?: string;
}) {
  const lookingGreat = checklist
    .filter((i) => i.status !== "recommend")
    .every((i) => i.status === "ok");

  return (
    <div className="space-y-5">
      <div>
        {eyebrow ? (
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        {lookingGreat ? (
          <p className="mt-2 text-sm font-medium text-primary">
            Your listing looks great!
          </p>
        ) : null}
      </div>

      <CreatePreviewCard discovery={discovery} summary={summary} />
      <CreateChecklist items={checklist} />

      <CreateFooter
        secondaryLabel={editLabel}
        onSecondary={onEdit}
        primaryLabel={publishLabel}
        onPrimary={onPublish}
        primaryDisabled={!canPublish}
        primaryLoading={publishing}
      />
    </div>
  );
}
