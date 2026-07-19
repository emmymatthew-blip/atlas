import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { runBusinessAiTool } from "@/features/ai/server";
import { assertFeatureAccess } from "@/features/monetization/services";

const schema = z.object({
  action: z.enum([
    "improve_description",
    "suggest_categories",
    "generate_captions",
    "suggest_promotions",
  ]),
  businessId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  description: z.string().max(2000).optional().nullable(),
  category: z.string().max(80).optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = schema.parse(await request.json());

    if (body.businessId) {
      const access = await assertFeatureAccess(body.businessId, "ai_assistant");
      if (!access.success) {
        return NextResponse.json(
          {
            success: false,
            error: { message: access.error, code: access.code },
          },
          { status: 403 },
        );
      }
    }

    const data = await runBusinessAiTool({
      action: body.action,
      name: body.name,
      description: body.description,
      category: body.category,
      userId: user.id,
      businessId: body.businessId,
    });
    return NextResponse.json({ success: true, data });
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
          message: error instanceof Error ? error.message : "AI tools failed",
          code: "BUSINESS_AI_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
