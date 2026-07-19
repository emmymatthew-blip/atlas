import { z } from "zod";

export const campaignCreateSchema = z
  .object({
    discoveryId: z.string().uuid(),
    name: z.string().trim().min(3).max(120),
    audience: z.record(z.string(), z.unknown()).optional().nullable(),
    locationId: z.string().uuid().optional().nullable(),
    locationHint: z.string().trim().max(80).optional().nullable(),
    budget: z.coerce.number().nonnegative().max(1_000_000_000).optional().nullable(),
    currency: z.string().trim().length(3).optional(),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
    status: z
      .enum(["DRAFT", "SCHEDULED", "ACTIVE", "PAUSED", "ENDED"])
      .default("DRAFT"),
  })
  .refine((value) => value.endsAt > value.startsAt, {
    message: "End date must be after start date",
    path: ["endsAt"],
  });

export const campaignUpdateSchema = z.object({
  status: z.enum(["DRAFT", "SCHEDULED", "ACTIVE", "PAUSED", "ENDED"]).optional(),
  name: z.string().trim().min(3).max(120).optional(),
  endsAt: z.coerce.date().optional(),
});

export const scheduleDiscoverySchema = z.object({
  discoveryId: z.string().uuid(),
  scheduledAt: z.coerce.date(),
});

export const leadCreateSchema = z.object({
  type: z.enum([
    "WHATSAPP_CONTACT",
    "PHONE_CLICK",
    "WEBSITE_CLICK",
    "PROFILE_INTEREST",
  ]),
  discoveryId: z.string().uuid().optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const subscriptionPlanSchema = z.object({
  plan: z.enum(["FREE", "BUSINESS_PRO", "ENTERPRISE"]),
});

export type CampaignCreateInput = z.infer<typeof campaignCreateSchema>;
export type ScheduleDiscoveryInput = z.infer<typeof scheduleDiscoverySchema>;
