import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { getProduct } from "@/features/marketplace/services";
import { recordInteraction } from "@/features/discovery/services";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const auth = await getAuthUser();
    const result = await getProduct(id, { viewerId: auth?.id });

    if (result.success && auth?.id) {
      void recordInteraction({
        userId: auth.id,
        discoveryId: result.data.id,
        type: "PRODUCT_VIEW",
      }).catch(() => undefined);
    }

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to load product",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
