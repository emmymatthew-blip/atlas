import { z } from "zod";
import { campaignCreateSchema } from "@/features/business/schemas/growth";

/** Same as campaign create — budget/currency already on campaign schema. */
export const promotionCreateSchema = campaignCreateSchema;

export const planChangeSchema = z.object({
  plan: z.enum(["FREE", "BUSINESS_PRO", "ENTERPRISE"]),
});

export type PromotionCreateSchemaInput = z.infer<typeof promotionCreateSchema>;
