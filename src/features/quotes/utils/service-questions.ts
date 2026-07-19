import type { BudgetOption } from "@/features/quotes/schemas";
import { BUDGET_OPTIONS } from "@/features/quotes/schemas";

export type ServiceQuestionDef = {
  key: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  inputType?: "TEXT" | "TEXTAREA" | "SELECT" | "NUMBER";
  options?: string[];
};

const DEFAULT_QUESTIONS: ServiceQuestionDef[] = [
  {
    key: "project_type",
    label: "Project type",
    placeholder: "e.g. Branding, wedding, renovation",
    required: true,
    inputType: "TEXT",
  },
  {
    key: "requirements",
    label: "Key requirements",
    placeholder: "Must-haves, constraints, style…",
    required: true,
    inputType: "TEXTAREA",
  },
  {
    key: "timeline",
    label: "Preferred timeline",
    placeholder: "ASAP, this month, flexible…",
    required: true,
    inputType: "TEXT",
  },
];

const BY_CATEGORY: Record<string, ServiceQuestionDef[]> = {
  photography: [
    {
      key: "event_type",
      label: "Event type",
      required: true,
      inputType: "SELECT",
      options: ["Wedding", "Portrait", "Product", "Event", "Other"],
    },
    {
      key: "guest_count",
      label: "Number of guests / subjects",
      inputType: "NUMBER",
      placeholder: "50",
    },
    {
      key: "coverage_duration",
      label: "Coverage duration",
      required: true,
      placeholder: "e.g. 8 hours",
    },
    {
      key: "deliverables",
      label: "Deliverables needed",
      inputType: "TEXTAREA",
      placeholder: "Edited photos, album, video…",
    },
  ],
  design: [
    {
      key: "design_count",
      label: "Number of designs / concepts",
      required: true,
      inputType: "NUMBER",
    },
    {
      key: "revisions",
      label: "Revision count expected",
      inputType: "SELECT",
      options: ["1–2", "3–5", "Unlimited", "Not sure"],
    },
    {
      key: "brand_requirements",
      label: "Brand requirements",
      inputType: "TEXTAREA",
      placeholder: "Colors, fonts, references…",
    },
  ],
  construction: [
    {
      key: "project_size",
      label: "Project size",
      required: true,
      placeholder: "e.g. 3-bedroom flat, 200sqm",
    },
    {
      key: "materials",
      label: "Materials preference",
      inputType: "TEXTAREA",
    },
    {
      key: "build_timeline",
      label: "Construction timeline",
      required: true,
    },
  ],
  cleaning: [
    {
      key: "property_size",
      label: "Property size / rooms",
      required: true,
    },
    {
      key: "cleaning_type",
      label: "Type of cleaning",
      required: true,
      inputType: "SELECT",
      options: ["Regular", "Deep clean", "Move-in/out", "Post-construction"],
    },
  ],
};

/**
 * Resolve dynamic questions for a category slug.
 * Prefers DB templates when provided; falls back to built-in defs.
 */
export function resolveServiceQuestions(
  categorySlug?: string | null,
  dbQuestions?: Array<{
    questionKey: string;
    questionLabel: string;
    inputType: string;
    options?: unknown;
    placeholder?: string | null;
    required: boolean;
    sortOrder: number;
  }>,
): ServiceQuestionDef[] {
  if (dbQuestions && dbQuestions.length > 0) {
    return dbQuestions
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((q) => ({
        key: q.questionKey,
        label: q.questionLabel,
        inputType: (q.inputType as ServiceQuestionDef["inputType"]) ?? "TEXT",
        options: Array.isArray(q.options)
          ? (q.options as string[])
          : undefined,
        placeholder: q.placeholder ?? undefined,
        required: q.required,
      }));
  }

  if (!categorySlug) return DEFAULT_QUESTIONS;

  // Match against slug path segments (e.g. wedding-photography → photography)
  const key = categorySlug.toLowerCase().replace(/\s+/g, "-");
  const segments = key.split(/[-_/]/g).filter(Boolean);
  const matched = Object.entries(BY_CATEGORY).find(([slug]) => {
    if (key.includes(slug) || slug.includes(key)) return true;
    return segments.some(
      (segment) => segment === slug || segment.includes(slug) || slug.includes(segment),
    );
  });
  if (matched) {
    return [
      ...matched[1],
      ...DEFAULT_QUESTIONS.filter((q) => q.key === "timeline"),
    ];
  }
  return DEFAULT_QUESTIONS;
}

export function budgetFromOption(option?: BudgetOption | null): {
  budgetMin: number | null;
  budgetMax: number | null;
  budgetLabel: string | null;
} {
  if (!option) {
    return { budgetMin: null, budgetMax: null, budgetLabel: null };
  }
  const row = BUDGET_OPTIONS.find((o) => o.value === option);
  if (!row) {
    return { budgetMin: null, budgetMax: null, budgetLabel: null };
  }
  return {
    budgetMin: row.min,
    budgetMax: row.max,
    budgetLabel: row.label,
  };
}
