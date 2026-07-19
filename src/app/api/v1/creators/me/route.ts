import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { getCreatorByUserId } from "@/features/creator/services/creator-service";

export async function GET() {
  try {
    const user = await ensurePublicUser();
    const creator = await getCreatorByUserId(user.id);
    if (!creator) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "Not an active creator", code: "NOT_CREATOR" },
        },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: creator });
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
          code: "CREATOR_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
