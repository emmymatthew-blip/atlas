import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { listProviderQuoteInbox } from "@/features/quotes/services";
import { serializeForClient } from "@/lib/serialize";

type RouteContext = { params: Promise<{ businessId: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { businessId } = await context.params;
    const result = await listProviderQuoteInbox(user.id, businessId);
    const status = result.success
      ? 200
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
        error: { message: "Failed to load inbox", code: "INTERNAL_ERROR" },
      },
      { status: 500 },
    );
  }
}
