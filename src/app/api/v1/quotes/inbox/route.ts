import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  listProviderQuoteInbox,
  getQuoteMetrics,
} from "@/features/quotes/services";
import { serializeForClient } from "@/lib/serialize";
import { prisma } from "@/lib/prisma";

/** Provider inbox across all owned businesses. */
export async function GET(request: Request) {
  try {
    const user = await ensurePublicUser();
    const url = new URL(request.url);
    const businessId = url.searchParams.get("businessId") ?? undefined;
    const metricsOnly = url.searchParams.get("metrics") === "1";

    if (typeof prisma.quoteRequest?.findMany !== "function") {
      return NextResponse.json(
        {
          success: false,
          error: {
            message:
              "Quote engine client is stale. Restart the Next.js server (npm run dev).",
            code: "PRISMA_STALE_CLIENT",
          },
        },
        { status: 503 },
      );
    }

    if (metricsOnly) {
      const metrics = await getQuoteMetrics(user.id, businessId);
      return NextResponse.json(
        metrics.success
          ? { success: true, data: serializeForClient(metrics.data) }
          : metrics,
        { status: metrics.success ? 200 : 400 },
      );
    }

    const result = await listProviderQuoteInbox(user.id, businessId);
    return NextResponse.json(
      result.success
        ? { success: true, data: serializeForClient(result.data) }
        : result,
      { status: result.success ? 200 : 400 },
    );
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

    const message =
      error instanceof Error ? error.message : "Failed to load inbox";
    console.error("[quotes/inbox]", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          message,
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
