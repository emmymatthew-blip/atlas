import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { getBusinessAnalytics } from "@/features/business/services";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const periodDays = Number(searchParams.get("days") ?? 30);
    const analytics = await getBusinessAnalytics(
      user.id,
      id,
      Number.isFinite(periodDays) ? periodDays : 30,
    );
    return NextResponse.json({ success: true, data: analytics });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          success: false,
          error: { message: error.message, code: error.code },
        },
        {
          status:
            error.code === "UNAUTHENTICATED"
              ? 401
              : error.code === "FORBIDDEN"
                ? 403
                : 404,
        },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error
              ? error.message
              : "Failed to load analytics",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
