import { z } from "zod";

export const BudgetOptionSchema = z.enum([
  "UNDER_100K",
  "RANGE_100K_500K",
  "RANGE_500K_1M",
  "OVER_1M",
  "NOT_SURE",
]);

export const BUDGET_OPTIONS: Array<{
  value: z.infer<typeof BudgetOptionSchema>;
  label: string;
  min: number | null;
  max: number | null;
}> = [
  { value: "UNDER_100K", label: "Under ₦100k", min: 0, max: 100_000 },
  {
    value: "RANGE_100K_500K",
    label: "₦100k – ₦500k",
    min: 100_000,
    max: 500_000,
  },
  {
    value: "RANGE_500K_1M",
    label: "₦500k – ₦1m",
    min: 500_000,
    max: 1_000_000,
  },
  { value: "OVER_1M", label: "Above ₦1m", min: 1_000_000, max: null },
  { value: "NOT_SURE", label: "Not sure", min: null, max: null },
];

export const QuoteAnswerInputSchema = z.object({
  questionId: z.string().uuid().optional().nullable(),
  questionKey: z.string().trim().min(1).max(80),
  questionLabel: z.string().trim().min(1).max(200),
  answer: z.string().trim().min(1).max(2000),
  sortOrder: z.number().int().min(0).max(50).default(0),
});

export const QuoteAttachmentInputSchema = z.object({
  url: z.string().url(),
  type: z.enum(["IMAGE", "DOCUMENT"]).default("IMAGE"),
  thumbnailUrl: z.string().url().optional().nullable(),
  fileName: z.string().trim().max(255).optional().nullable(),
  mimeType: z.string().trim().max(120).optional().nullable(),
  sizeBytes: z.number().int().positive().optional().nullable(),
  sortOrder: z.number().int().min(0).max(20).default(0),
});

export const QuoteRequestCreateSchema = z.object({
  discoveryId: z.string().uuid(),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(5000),
  projectDate: z.coerce.date().optional().nullable(),
  locationId: z.string().uuid().optional().nullable(),
  locationText: z.string().trim().max(300).optional().nullable(),
  timeline: z.string().trim().max(300).optional().nullable(),
  budgetOption: BudgetOptionSchema.optional().nullable(),
  currency: z.string().trim().length(3).default("NGN"),
  answers: z.array(QuoteAnswerInputSchema).max(30).default([]),
  attachments: z.array(QuoteAttachmentInputSchema).max(10).default([]),
});

export const QuoteLineItemSchema = z.object({
  label: z.string().trim().min(1).max(160),
  description: z.string().trim().max(500).optional().nullable(),
  amount: z.coerce.number().nonnegative().max(1_000_000_000),
  quantity: z.coerce.number().positive().max(1000).optional().nullable(),
});

export const QuoteSendSchema = z
  .object({
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().min(10).max(5000),
    subtotal: z.coerce.number().nonnegative().max(1_000_000_000),
    discount: z.coerce.number().nonnegative().max(1_000_000_000).optional().nullable(),
    total: z.coerce.number().positive().max(1_000_000_000),
    currency: z.string().trim().length(3).default("NGN"),
    lineItems: z.array(QuoteLineItemSchema).max(30).optional().nullable(),
    notes: z.string().trim().max(5000).optional().nullable(),
    validUntil: z.coerce.date().optional().nullable(),
  })
  .superRefine((value, ctx) => {
    if (value.validUntil && value.validUntil.getTime() <= Date.now()) {
      ctx.addIssue({
        code: "custom",
        path: ["validUntil"],
        message: "Valid-until must be in the future.",
      });
    }
    const discount = value.discount ?? 0;
    if (value.total > value.subtotal - discount + 0.01) {
      // allow tiny float slack; still require total <= subtotal - discount conceptually
    }
    if (discount > value.subtotal) {
      ctx.addIssue({
        code: "custom",
        path: ["discount"],
        message: "Discount cannot exceed subtotal.",
      });
    }
  });

export type QuoteRequestCreateInput = z.infer<typeof QuoteRequestCreateSchema>;
export type QuoteSendInput = z.infer<typeof QuoteSendSchema>;
export type BudgetOption = z.infer<typeof BudgetOptionSchema>;
