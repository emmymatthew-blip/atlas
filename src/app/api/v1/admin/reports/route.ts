import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth";
import { listReports } from "@/features/admin/services";

export async function GET() {
  try {
    const reports = await listReports();
    return NextResponse.json({ success: true, data: reports });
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
          message: error instanceof Error ? error.message : "Failed",
          code: "ADMIN_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
