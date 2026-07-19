import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { declineQuote } from "@/features/quotes/services";
import { trackServerEvent } from "@/features/analytics/server";
import { serializeForClient } from "@/lib/serialize";
import { toApiResult } from "@/services";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const result = await declineQuote(user.id, id);

    if (result.success) {
      void trackServerEvent({
        event: "quote_declined",
        distinctId: user.id,
        properties: {
          quote_id: id,
          quote_request_id: result.data.id,
          business_id: result.data.businessId ?? undefined,
        },
      });
    }

    const status = result.success
      ? 200
      : result.code === "FORBIDDEN"
        ? 403
        : result.code === "NOT_FOUND"
          ? 404
          : 400;
    return NextResponse.json(
      result.success
        ? { success: true, data: serializeForClient(result.data) }
        : toApiResult(result),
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
        error: { message: "Failed to decline quote", code: "INTERNAL_ERROR" },
      },
      { status: 500 },
    );
  }
}
