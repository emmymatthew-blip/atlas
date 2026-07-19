import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/auth";
import { processAiJobs } from "@/features/ai/server";
import { trackServerEvent } from "@/features/analytics/server";

const eventSchema = z.object({
  event: z.enum([
    "ai_recommendation_clicked",
    "recommendation_success",
    "ai_search_used",
  ]),
  discoveryId: z.string().uuid().optional(),
});

/** Client analytics for AI recommendation outcomes. */
export async function POST(request: Request) {
  try {
    const auth = await getAuthUser();
    const body = eventSchema.parse(await request.json());
    void trackServerEvent({
      event: body.event,
      distinctId: auth?.id,
      properties: {
        discovery_id: body.discoveryId,
        source: "ai_events_api",
      },
    });
    return NextResponse.json({ success: true, data: { tracked: true } });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Track failed",
          code: "AI_EVENT_ERROR",
        },
      },
      { status: 400 },
    );
  }
}

/** Optional worker endpoint to drain the AI job queue. */
export async function PUT() {
  try {
    const result = await processAiJobs(10);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Queue failed",
          code: "AI_QUEUE_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
