import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { createShareableCollection } from "@/features/creator/services/community-collection-service";
import { trackServerEvent } from "@/features/analytics/server";

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const result = await createShareableCollection(user.id, await request.json());
    if (result.success) {
      void trackServerEvent({
        event: "collection_created",
        distinctId: user.id,
        properties: { source: "creator_collections" },
      });
    }
    return NextResponse.json(result, {
      status: result.success ? 201 : 400,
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
          code: "COLLECTION_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
