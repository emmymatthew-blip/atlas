import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { getCreatorAnalytics } from "@/features/creator/services/creator-service";

export async function GET() {
  try {
    const user = await ensurePublicUser();
    const result = await getCreatorAnalytics(user.id);
    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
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
          code: "CREATOR_ANALYTICS_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
