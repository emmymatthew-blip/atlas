import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { getActivityFeed } from "@/features/interactions/services";
import type { ActivityTab } from "@/features/interactions/types/activity";
import { serializeForClient } from "@/lib/serialize";

const TABS: ActivityTab[] = [
  "all",
  "following",
  "saved",
  "quotes",
  "alerts",
];

export async function GET(request: Request) {
  try {
    const user = await ensurePublicUser();
    const { searchParams } = new URL(request.url);
    const tabParam = (searchParams.get("tab") ?? "all") as ActivityTab;
    const tab = TABS.includes(tabParam) ? tabParam : "all";
    const cursor = searchParams.get("cursor");
    const limitRaw = Number(searchParams.get("limit") ?? "15");

    const data = await getActivityFeed({
      userId: user.id,
      tab,
      cursor,
      limit: Number.isFinite(limitRaw) ? limitRaw : 15,
    });

    return NextResponse.json({
      success: true,
      data: serializeForClient(data),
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
          message: "Activity isn’t available right now.",
          code: "ACTIVITY_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
