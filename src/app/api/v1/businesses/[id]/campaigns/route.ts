import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { listCampaigns, updateCampaign } from "@/features/business/services";
import {
  activatePromotion,
  createPromotion,
} from "@/features/monetization/services";
import { promotionCreateSchema } from "@/features/monetization/schemas";
import { trackServerEvent } from "@/features/analytics/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const campaigns = await listCampaigns(user.id, id);
    return NextResponse.json({ success: true, data: campaigns });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          success: false,
          error: { message: error.message, code: error.code },
        },
        { status: 401 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "CAMPAIGN_ERROR",
        },
      },
      { status: 400 },
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const body = await request.json();

    if (body?.action === "start" && body.campaignId) {
      const result = await activatePromotion(user.id, id, body.campaignId);
      if (result.success) {
        void trackServerEvent({
          event: "campaign_started",
          distinctId: user.id,
          properties: { business_id: id, source: "campaigns_api" },
        });
      }
      return NextResponse.json(result, {
        status: result.success
          ? 200
          : result.code === "ENTITLEMENT_DENIED"
            ? 403
            : 400,
      });
    }

    if (body?.action === "update" && body.campaignId) {
      const result = await updateCampaign(user.id, id, body.campaignId, body);
      return NextResponse.json(result, {
        status: result.success ? 200 : 404,
      });
    }

    const input = promotionCreateSchema.parse(body);
    const result = await createPromotion(user.id, id, input);
    if (result.success) {
      void trackServerEvent({
        event: "promotion_created",
        distinctId: user.id,
        properties: { business_id: id, source: "campaigns_api" },
      });
    }
    return NextResponse.json(result, {
      status: result.success
        ? 201
        : result.code === "ENTITLEMENT_DENIED"
          ? 403
          : 400,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          success: false,
          error: { message: error.message, code: error.code },
        },
        { status: 401 },
      );
    }
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Validation failed",
            code: "VALIDATION_ERROR",
            details: error.flatten(),
          },
        },
        { status: 422 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "CAMPAIGN_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
