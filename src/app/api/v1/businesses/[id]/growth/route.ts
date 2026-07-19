import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { getBusinessGrowthInsights } from "@/features/business/services";
import { trackServerEvent } from "@/features/analytics/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const days = Number(searchParams.get("days") ?? 30);
    const data = await getBusinessGrowthInsights(user.id, id, days);

    void trackServerEvent({
      event: "analytics_viewed",
      distinctId: user.id,
      properties: { business_id: id, source: "growth_insights" },
    });
    void trackServerEvent({
      event: "business_dashboard_viewed",
      distinctId: user.id,
      properties: { business_id: id, source: "growth_insights" },
    });

    return NextResponse.json({ success: true, data });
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
          message: error instanceof Error ? error.message : "Failed",
          code: "GROWTH_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
