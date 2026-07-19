import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  getBusinessContentCalendar,
  scheduleDiscoveryPublish,
  publishDueScheduledDiscoveries,
} from "@/features/business/services";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    void publishDueScheduledDiscoveries(10).catch(() => undefined);
    const calendar = await getBusinessContentCalendar(user.id, id);
    return NextResponse.json({ success: true, data: calendar });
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
          code: "CALENDAR_ERROR",
        },
      },
      { status: 400 },
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const result = await scheduleDiscoveryPublish(
      user.id,
      id,
      await request.json(),
    );
    return NextResponse.json(result, {
      status: result.success ? 200 : 400,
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
          code: "CALENDAR_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
