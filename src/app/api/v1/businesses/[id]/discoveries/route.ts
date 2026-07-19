import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  listBusinessDiscoveries,
  listPublicBusinessDiscoveries,
} from "@/features/business/services";
import { serializeForClient } from "@/lib/serialize";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");

    // Public published feed for business profile (no ownership required)
    if (scope === "public") {
      const cursor = searchParams.get("cursor");
      const limitRaw = Number(searchParams.get("limit") ?? "8");
      const result = await listPublicBusinessDiscoveries({
        businessId: id,
        cursor,
        limit: Number.isFinite(limitRaw) ? limitRaw : 8,
      });
      return NextResponse.json({
        success: true,
        data: {
          items: serializeForClient(result.items),
          hasMore: result.hasMore,
          nextCursor: result.nextCursor,
        },
      });
    }

    const user = await ensurePublicUser();
    const discoveries = await listBusinessDiscoveries(user.id, id);
    return NextResponse.json({
      success: true,
      data: serializeForClient(discoveries),
    });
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
          message: "Discoveries aren’t available right now.",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
