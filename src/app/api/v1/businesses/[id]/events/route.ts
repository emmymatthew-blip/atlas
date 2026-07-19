import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/auth";
import {
  getBusinessByIdOrSlug,
  trackBusinessEvent,
  recordBusinessLead,
} from "@/features/business/services";
import { trackServerEvent } from "@/features/analytics/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const eventSchema = z.object({
  type: z.enum([
    "PROFILE_VIEW",
    "WHATSAPP_CLICK",
    "PHONE_CLICK",
    "WEBSITE_CLICK",
    "LEAD_GENERATED",
  ]),
  discoveryId: z.string().uuid().optional().nullable(),
});

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = eventSchema.parse(await request.json());
    const business = await getBusinessByIdOrSlug(id);
    if (!business.success) {
      return NextResponse.json(business, { status: 404 });
    }

    const auth = await getAuthUser();
    await trackBusinessEvent({
      businessId: business.data.id,
      userId: auth?.id,
      type: body.type,
    });

    if (body.type !== "PROFILE_VIEW") {
      const leadType =
        body.type === "WHATSAPP_CLICK"
          ? "WHATSAPP_CONTACT"
          : body.type === "PHONE_CLICK"
            ? "PHONE_CLICK"
            : body.type === "WEBSITE_CLICK"
              ? "WEBSITE_CLICK"
              : "PROFILE_INTEREST";
      await recordBusinessLead({
        businessId: business.data.id,
        discoveryId: body.discoveryId,
        userId: auth?.id,
        type: leadType,
      });
    }

    void trackServerEvent({
      event:
        body.type === "WHATSAPP_CLICK"
          ? "whatsapp_clicked"
          : body.type === "PROFILE_VIEW"
            ? "business_viewed"
            : "business_lead_generated",
      distinctId: auth?.id,
      properties: {
        business_id: business.data.id,
        source: "business_events_api",
      },
    });

    return NextResponse.json({ success: true, data: { tracked: true } });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to track event",
          code: "EVENT_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
