import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth";
import { getMonetizationOverview } from "@/features/monetization/services";

export async function GET() {
  try {
    const data = await getMonetizationOverview();
    return NextResponse.json({ success: true, data });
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
        error: {
          message:
            error instanceof Error ? error.message : "Monetization error",
          code: "ADMIN_MONETIZATION_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
