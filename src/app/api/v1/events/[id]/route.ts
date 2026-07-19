import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { getEvent } from "@/features/events/services";
import { recordInteraction } from "@/features/discovery/services";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const auth = await getAuthUser();
    const result = await getEvent(id, { viewerId: auth?.id });

    if (result.success && auth?.id) {
      void recordInteraction({
        userId: auth.id,
        discoveryId: result.data.id,
        type: "EVENT_VIEW",
      }).catch(() => undefined);
    }

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to load event",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
