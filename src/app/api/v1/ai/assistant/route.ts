import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/auth";
import { runDiscoveryAssistant } from "@/features/ai/server";

const schema = z.object({
  message: z.string().trim().min(2).max(400),
  locationId: z.string().uuid().optional().nullable(),
  limit: z.number().int().min(1).max(20).optional(),
});

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser();
    const body = schema.parse(await request.json());
    const data = await runDiscoveryAssistant({
      message: body.message,
      userId: auth?.id,
      locationId: body.locationId,
      limit: body.limit,
    });
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Assistant unavailable",
          code: "ASSISTANT_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
