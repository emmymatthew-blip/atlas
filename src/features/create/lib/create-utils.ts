/**
 * Create progress + checklist utilities.
 */

import type {
  CreateChecklistItem,
  CreateSectionDef,
  CreateSectionId,
} from "./types";

export const DEFAULT_LISTING_SECTIONS: CreateSectionDef[] = [
  { id: "media", label: "Media", estimateMinutes: 2, required: true },
  { id: "basics", label: "Basics", estimateMinutes: 2, required: true },
  { id: "category", label: "Category", estimateMinutes: 1, required: true },
  { id: "location", label: "Location", estimateMinutes: 1, required: true },
  { id: "business", label: "Business", estimateMinutes: 1, required: false },
  { id: "pricing", label: "Pricing", estimateMinutes: 2, required: true },
  { id: "contact", label: "Contact", estimateMinutes: 1, required: true },
  { id: "review", label: "Review", estimateMinutes: 1, required: true },
];

const SECTION_LABELS: Record<CreateSectionId, string> = {
  media: "Media",
  basics: "Basics",
  category: "Category",
  location: "Location",
  business: "Business",
  pricing: "Pricing",
  details: "Details",
  contact: "Contact",
  review: "Review",
  publish: "Publish",
};

/** Progress label for the last completed (or current) section. */
export function sectionLabel(id?: CreateSectionId) {
  if (!id) return "Getting started";
  return SECTION_LABELS[id] ?? "Keep going";
}

/** Sections for event / job wizards (no marketplace pricing step). */
export const EVENT_STYLE_SECTIONS: CreateSectionDef[] = [
  { id: "media", label: "Media", estimateMinutes: 2, required: true },
  { id: "basics", label: "Basics", estimateMinutes: 2, required: true },
  { id: "details", label: "Details", estimateMinutes: 2, required: true },
  { id: "location", label: "Location", estimateMinutes: 1, required: true },
  { id: "business", label: "Business", estimateMinutes: 1, required: false },
  { id: "contact", label: "Contact", estimateMinutes: 1, required: true },
  { id: "review", label: "Review", estimateMinutes: 1, required: true },
];

export function computeProgress(input: {
  sections: CreateSectionDef[];
  completed: Set<CreateSectionId> | CreateSectionId[];
}) {
  const completed = new Set(input.completed);
  const required = input.sections.filter((s) => s.required !== false);
  const done = required.filter((s) => completed.has(s.id)).length;
  const total = Math.max(required.length, 1);
  const percent = Math.round((done / total) * 100);
  const remainingMinutes = required
    .filter((s) => !completed.has(s.id))
    .reduce((sum, s) => sum + (s.estimateMinutes ?? 1), 0);
  const currentIndex = Math.min(done + 1, total);
  return {
    done,
    total,
    percent,
    currentIndex,
    remainingMinutes,
    label: `Step ${currentIndex} of ${total}`,
  };
}

export function buildListingChecklist(input: {
  mediaOk: boolean;
  titleOk: boolean;
  descriptionOk: boolean;
  categoryOk: boolean;
  locationOk: boolean;
  contactOk: boolean;
  pricingOk?: boolean;
  mediaCount: number;
}): CreateChecklistItem[] {
  const items: CreateChecklistItem[] = [
    {
      id: "title",
      label: "Title",
      status: input.titleOk ? "ok" : "missing",
    },
    {
      id: "photos",
      label: "Photos",
      status: input.mediaOk ? "ok" : "missing",
    },
    {
      id: "category",
      label: "Category",
      status: input.categoryOk ? "ok" : "missing",
    },
    {
      id: "location",
      label: "Location",
      status: input.locationOk ? "ok" : "missing",
    },
    {
      id: "contact",
      label: "Contact",
      status: input.contactOk ? "ok" : "missing",
    },
  ];
  if (input.pricingOk !== undefined) {
    items.push({
      id: "pricing",
      label: "Pricing",
      status: input.pricingOk ? "ok" : "missing",
    });
  }
  if (input.mediaOk && input.mediaCount < 3) {
    items.push({
      id: "more-photos",
      label: "Add more photos",
      status: "recommend",
      hint: "Listings with 3+ images typically get more discovery engagement.",
    });
  }
  if (!input.descriptionOk) {
    items.push({
      id: "description",
      label: "Description",
      status: "missing",
    });
  }
  return items;
}
