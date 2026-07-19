import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  createCollection,
  listCollections,
} from "@/features/interactions/services";
import { trackEngagementAnalytics } from "@/features/interactions/utils/analytics";

export async function GET() {
  try {
    const user = await ensurePublicUser();
    const collections = await listCollections(user.id);
    return NextResponse.json({ success: true, data: collections });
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
      { status: 500 },
    );
  }
}

const createSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = createSchema.parse(await request.json());
    const result = await createCollection(user.id, body.name);
    if (result.success) {
      trackEngagementAnalytics({
        event: "collection_created",
        collectionId: result.data.id,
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
