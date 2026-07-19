import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  getBusinessSubscription,
  setBusinessPlan,
  listBusinessIntegrationFoundations,
  runBusinessGrowthAssistant,
  getOwnedBusinesses,
} from "@/features/business/services";
import { assertFeatureAccess } from "@/features/monetization/services";
import { trackServerEvent } from "@/features/analytics/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const subscription = await getBusinessSubscription(user.id, id);
    return NextResponse.json({
      success: true,
      data: {
        subscription,
        integrations: listBusinessIntegrationFoundations(),
      },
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
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "SUBSCRIPTION_ERROR",
        },
      },
      { status: 400 },
    );
  }
}

const planSchema = z.object({
  action: z.literal("set_plan"),
  plan: z.enum(["FREE", "BUSINESS_PRO", "ENTERPRISE"]),
});

const aiSchema = z.object({
  action: z.literal("ai_assist"),
  aiAction: z.enum([
    "improve_description",
    "suggest_content_ideas",
    "suggest_promotions",
    "recommend_posting_times",
  ]),
});

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const body = await request.json();

    if (body?.action === "set_plan") {
      const input = planSchema.parse(body);
      const previous = await getBusinessSubscription(user.id, id);
      const result = await setBusinessPlan(user.id, id, input.plan);
      if (result.success) {
        const eventName =
          input.plan === "FREE"
            ? "subscription_cancelled"
            : previous.plan === "FREE"
              ? "subscription_started"
              : "subscription_started";
        void trackServerEvent({
          event: eventName,
          distinctId: user.id,
          properties: {
            business_id: id,
            source: input.plan,
          },
        });
        void trackServerEvent({
          event: "business_upgrade_viewed",
          distinctId: user.id,
          properties: { business_id: id, source: input.plan },
        });
      }
      return NextResponse.json(result);
    }

    if (body?.action === "ai_assist") {
      const access = await assertFeatureAccess(id, "ai_assistant");
      if (!access.success) {
        return NextResponse.json(access, { status: 403 });
      }

      const input = aiSchema.parse(body);
      const owned = await getOwnedBusinesses(user.id);
      const business = owned.find((b) => b.id === id);
      if (!business) {
        return NextResponse.json(
          {
            success: false,
            error: { message: "Business not found", code: "NOT_FOUND" },
          },
          { status: 404 },
        );
      }
      const data = await runBusinessGrowthAssistant({
        ownerId: user.id,
        businessId: id,
        action: input.aiAction,
        name: business.name,
        description: business.description,
        category: business.category?.name,
      });
      return NextResponse.json({ success: true, data });
    }

    return NextResponse.json(
      {
        success: false,
        error: { message: "Unsupported action", code: "INVALID_ACTION" },
      },
      { status: 400 },
    );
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
          code: "GROWTH_TOOLS_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
