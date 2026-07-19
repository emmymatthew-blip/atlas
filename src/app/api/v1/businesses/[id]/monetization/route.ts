import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  getEntitlementSummary,
  getPremiumBusinessInsights,
} from "@/features/monetization/services";
import {
  listCreatorMonetizationFoundations,
} from "@/features/monetization/stubs/creator-monetization";
import { listMarketplaceFeeFoundations } from "@/features/monetization/stubs/marketplace-fees";
import { listPaymentProviderFoundations } from "@/features/monetization/stubs/payment-providers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const view = searchParams.get("view");

    const summary = await getEntitlementSummary(user.id, id);

    if (view === "premium") {
      const premium = await getPremiumBusinessInsights(user.id, id);
      return NextResponse.json(
        {
          success: premium.success,
          data: premium.success
            ? { premium: premium.data, plan: summary.plan }
            : undefined,
          error: premium.success
            ? undefined
            : { message: premium.error, code: premium.code },
        },
        { status: premium.success ? 200 : 403 },
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...summary,
        foundations: {
          creator: listCreatorMonetizationFoundations(),
          marketplaceFees: listMarketplaceFeeFoundations(),
          payments: listPaymentProviderFoundations(),
        },
      },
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
          message:
            error instanceof Error ? error.message : "Monetization error",
          code: "MONETIZATION_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
