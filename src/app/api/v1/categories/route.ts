import { NextResponse } from "next/server";
import {
  buildCategoryTree,
  flattenCategoryTree,
  listCategories,
  listPopularCategories,
} from "@/features/categories";

/**
 * GET /api/v1/categories
 * Query: discoveryType, parentId, q, popular, tree=1
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const discoveryType = searchParams.get("discoveryType");
    const parentId = searchParams.get("parentId");
    const q = searchParams.get("q");
    const popular = searchParams.get("popular") === "1";
    const asTree = searchParams.get("tree") === "1";

    if (popular) {
      const data = await listPopularCategories(discoveryType);
      return NextResponse.json({ success: true, data });
    }

    if (asTree) {
      const tree = await buildCategoryTree({
        discoveryType,
        parentId: parentId || undefined,
        q,
        activeOnly: true,
      });
      return NextResponse.json({
        success: true,
        data: {
          tree,
          flat: flattenCategoryTree(tree),
        },
      });
    }

    const data = await listCategories({
      discoveryType,
      parentId: parentId === "" ? null : parentId,
      q,
      activeOnly: true,
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to load categories",
          code: "CATEGORY_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
