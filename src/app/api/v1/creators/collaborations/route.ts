import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { expressCollaborationInterest } from "@/features/creator/services/collaboration-service";

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const result = await expressCollaborationInterest(
      user.id,
      await request.json(),
    );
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
        { status: error.code === "NOT_CREATOR" ? 403 : 401 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "COLLAB_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
