import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { getProperty } from "@/features/properties/services";
import { recordInteraction } from "@/features/discovery/services";
import { trackServerEvent } from "@/features/analytics/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const auth = await getAuthUser();
    const result = await getProperty(id, { viewerId: auth?.id });

    if (result.success && auth?.id) {
      void recordInteraction({
        userId: auth.id,
        discoveryId: result.data.id,
        type: "PROPERTY_VIEW",
      }).catch(() => undefined);
      void trackServerEvent({
        event: "property_viewed",
        distinctId: auth.id,
        properties: {
          discovery_id: result.data.id,
          discovery_type: "PROPERTY",
        },
      });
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
            error instanceof Error ? error.message : "Failed to load property",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
