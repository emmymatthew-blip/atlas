"use client";

import { useEffect, useMemo } from "react";
import {
  computeProgress,
  DEFAULT_LISTING_SECTIONS,
} from "@/features/create/lib/create-utils";
import type {
  CreateSectionDef,
  CreateSectionId,
} from "@/features/create/lib/types";

export function useCreateProgress(input: {
  sections?: CreateSectionDef[];
  completed: CreateSectionId[];
}) {
  const sections = input.sections ?? DEFAULT_LISTING_SECTIONS;
  return useMemo(
    () => computeProgress({ sections, completed: input.completed }),
    [sections, input.completed],
  );
}
