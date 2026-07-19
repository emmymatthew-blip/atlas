import { NextResponse } from "next/server";
import {
  getCreatorByUsername,
  listCreatorDiscoveries,
  listCreatorPublicCollections,
} from "@/features/creator/services/creator-service";
import { trackServerEvent } from "@/features/analytics/server";

type RouteContext = {
  params: Promise<{ username: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { username } = await context.params;
    const creator = await getCreatorByUsername(username);
    if (!creator) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "Creator not found", code: "NOT_FOUND" },
        },
        { status: 404 },
      );
    }

    const [discoveries, collections] = await Promise.all([
      listCreatorDiscoveries(creator.id),
      listCreatorPublicCollections(creator.id),
    ]);

    void trackServerEvent({
      event: "creator_profile_viewed",
      properties: {
        source: "creator_api",
      },
    });

    return NextResponse.json({
      success: true,
      data: { creator, discoveries, collections },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "CREATOR_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
