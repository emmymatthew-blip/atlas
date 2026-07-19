import { NextResponse } from "next/server";
import { suggestCategories } from "@/features/categories";

/**
 * GET /api/v1/categories/suggest?title=&description=&discoveryType=
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const data = await suggestCategories({
      title: searchParams.get("title"),
      description: searchParams.get("description"),
      discoveryType: searchParams.get("discoveryType"),
      limit: Number(searchParams.get("limit") ?? 6) || 6,
    });
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error
              ? error.message
              : "Failed to suggest categories",
          code: "CATEGORY_SUGGEST_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
