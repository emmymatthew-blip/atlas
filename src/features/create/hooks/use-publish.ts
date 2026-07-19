"use client";

import { useCallback, useState } from "react";
import type { CreatePhase, PublishStage } from "@/features/create/lib/types";

const STAGE_ORDER: PublishStage[] = [
  "uploading",
  "saving",
  "optimizing",
  "publishing",
  "done",
];

export function usePublish() {
  const [phase, setPhase] = useState<CreatePhase>("edit");
  const [publishing, setPublishing] = useState(false);
  const [publishStage, setPublishStage] = useState<PublishStage>("idle");
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);

  const runPublish = useCallback(
    async (executor: () => Promise<{ id: string }>) => {
      setPublishing(true);
      setPublishError(null);
      setPhase("publishing");
      setPublishStage("uploading");
      try {
        // Brief staged UX while the real network work runs
        const advance = async () => {
          for (const stage of STAGE_ORDER.slice(0, -1)) {
            setPublishStage(stage);
            await new Promise((r) => window.setTimeout(r, 280));
          }
        };
        const [, result] = await Promise.all([advance(), executor()]);
        setPublishedId(result.id);
        setPublishStage("done");
        setPhase("success");
        return result;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Publish failed";
        setPublishError(message);
        setPublishStage("error");
        setPhase("review");
        throw error;
      } finally {
        setPublishing(false);
      }
    },
    [],
  );

  return {
    phase,
    setPhase,
    publishing,
    publishStage,
    publishedId,
    publishError,
    runPublish,
  };
}
