import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { getQuoteRequest } from "@/features/quotes/services";
import { trackServerEvent } from "@/features/analytics/server";
import { serializeForClient } from "@/lib/serialize";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const url = new URL(request.url);
    const markViewed = url.searchParams.get("markViewed") === "1";
    const result = await getQuoteRequest(user.id, id, { markViewed });

    if (result.success && markViewed) {
      void trackServerEvent({
        event: "quote_viewed",
        distinctId: user.id,
        properties: {
          quote_request_id: result.data.id,
          discovery_id: result.data.discoveryId,
          business_id: result.data.businessId ?? undefined,
        },
      });
    }

    const status = result.success
      ? 200
      : result.code === "NOT_FOUND"
        ? 404
        : result.code === "FORBIDDEN"
          ? 403
          : 400;
    return NextResponse.json(
      result.success
        ? { success: true, data: serializeForClient(result.data) }
        : result,
      { status },
    );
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
        error: { message: "Failed to load request", code: "INTERNAL_ERROR" },
      },
      { status: 500 },
    );
  }
}
