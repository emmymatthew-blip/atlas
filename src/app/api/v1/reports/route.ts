import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { createReport } from "@/features/admin/services";
import { trackServerEvent } from "@/features/analytics/server";

const schema = z.object({
  targetType: z.enum(["DISCOVERY", "BUSINESS", "USER"]),
  targetId: z.string().uuid(),
  reason: z.enum([
    "SPAM",
    "FRAUD",
    "SCAM",
    "INCORRECT_INFORMATION",
    "INAPPROPRIATE_CONTENT",
  ]),
  details: z.string().trim().max(1000).optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = schema.parse(await request.json());
    const result = await createReport({
      reporterId: user.id,
      targetType: body.targetType,
      targetId: body.targetId,
      reason: body.reason,
      details: body.details,
    });

    if (result.success) {
      void trackServerEvent({
        event: "report_submitted",
        distinctId: user.id,
        properties: {
          source: body.targetType.toLowerCase(),
        },
      });
    }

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
        { status: 401 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "REPORT_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
