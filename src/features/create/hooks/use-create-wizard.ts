"use client";

import { useCallback, useState } from "react";
import type {
  CreatePhase,
  CreateSectionDef,
  CreateSectionId,
} from "@/features/create/lib/types";
import { useCreateProgress } from "./use-create-progress";
import { usePublish } from "./use-publish";

/**
 * Lightweight wizard controller for edit → review → publish → success.
 */
export function useCreateWizard(input?: {
  initialCompleted?: CreateSectionId[];
  sections?: CreateSectionDef[];
}) {
  const [completed, setCompleted] = useState<CreateSectionId[]>(
    input?.initialCompleted ?? [],
  );
  const progress = useCreateProgress({
    completed,
    sections: input?.sections,
  });
  const {
    phase,
    setPhase,
    publishing,
    publishStage,
    publishedId,
    publishError,
    runPublish,
  } = usePublish();

  const markComplete = useCallback((id: CreateSectionId) => {
    setCompleted((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const syncCompleted = useCallback((ids: CreateSectionId[]) => {
    setCompleted(ids);
  }, []);

  const goReview = useCallback(() => {
    setPhase("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [setPhase]);

  const goEdit = useCallback(() => {
    setPhase("edit");
  }, [setPhase]);

  return {
    phase: phase as CreatePhase,
    setPhase,
    progress,
    completed,
    markComplete,
    syncCompleted,
    goReview,
    goEdit,
    publishing,
    publishStage,
    publishedId,
    publishError,
    runPublish,
  };
}
