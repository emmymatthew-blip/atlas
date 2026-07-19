import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { QuoteSendSchema } from "@/features/quotes/schemas";
import { sendQuote } from "@/features/quotes/services";
import { trackServerEvent } from "@/features/analytics/server";
import { serializeForClient } from "@/lib/serialize";
import { toApiResult } from "@/services";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const input = QuoteSendSchema.parse(await request.json());
    const result = await sendQuote(user.id, id, input);

    if (result.success) {
      const latest = result.data.quotes[0];
      void trackServerEvent({
        event: "quote_sent",
        distinctId: user.id,
        properties: {
          quote_request_id: result.data.id,
          quote_id: latest?.id,
          business_id: result.data.businessId ?? undefined,
          amount: latest ? Number(latest.total) : undefined,
        },
      });
    }

    const status = result.success
      ? 201
      : result.code === "FORBIDDEN"
        ? 403
        : result.code === "NOT_FOUND"
          ? 404
          : 400;
    return NextResponse.json(
      result.success
        ? { success: true, data: serializeForClient(result.data) }
        : toApiResult(result),
      { status },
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
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Validation failed",
            code: "VALIDATION_ERROR",
            details: error.flatten(),
          },
        },
        { status: 422 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: { message: "Failed to send quote", code: "INTERNAL_ERROR" },
      },
      { status: 500 },
    );
  }
}
