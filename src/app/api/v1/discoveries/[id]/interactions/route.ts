import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { recordInteraction } from "@/features/discovery/services";
import { trackServerEvent } from "@/features/analytics/server";
import { z } from "zod";

const schema = z.object({
  type: z.enum([
    "VIEW",
    "PRODUCT_VIEW",
    "EVENT_VIEW",
    "JOB_VIEW",
    "PROPERTY_VIEW",
    "SAVE",
    "SHARE",
    "WHATSAPP_CONTACT",
    "CLICK",
  ]),
});

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const body = schema.parse(await request.json());

    await recordInteraction({
      userId: user.id,
      discoveryId: id,
      type: body.type,
    });

    const eventByType: Record<string, string> = {
      VIEW: "discovery_viewed",
      PRODUCT_VIEW: "discovery_viewed",
      EVENT_VIEW: "discovery_viewed",
      JOB_VIEW: "job_viewed",
      PROPERTY_VIEW: "property_viewed",
      SAVE: "discovery_saved",
      SHARE: "discovery_shared",
      WHATSAPP_CONTACT: "whatsapp_clicked",
    };
    const eventName = eventByType[body.type];
    if (eventName) {
      void trackServerEvent({
        event: eventName,
        distinctId: user.id,
        properties: {
          discovery_id: id,
          source: "interactions_api",
        },
      });
    }

    return NextResponse.json({ success: true, data: { recorded: true } });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          success: false,
          error: { message: error.message, code: error.code },
        },
        { status: error.code === "UNAUTHENTICATED" ? 401 : 403 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Could not record action",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
