import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  assertFollowTarget,
  countFollowers,
  isFollowing,
  listFollows,
  toggleFollow,
} from "@/features/interactions/services";
import { trackEngagementAnalytics } from "@/features/interactions/utils/analytics";
import { trackServerEvent } from "@/features/analytics/server";

const bodySchema = z.object({
  targetType: z.enum(["USER", "BUSINESS", "CATEGORY", "PLACE", "LOCATION"]),
  targetId: z.string().uuid(),
});

export async function GET(request: Request) {
  try {
    const user = await ensurePublicUser();
    const { searchParams } = new URL(request.url);
    const targetType = searchParams.get("targetType");
    const targetId = searchParams.get("targetId");

    if (targetType && targetId) {
      const parsed = bodySchema.parse({ targetType, targetId });
      const [following, followers] = await Promise.all([
        isFollowing({
          userId: user.id,
          targetType: parsed.targetType,
          targetId: parsed.targetId,
        }),
        countFollowers(parsed.targetType, parsed.targetId),
      ]);
      return NextResponse.json({
        success: true,
        data: { following, followers },
      });
    }

    const follows = await listFollows(user.id);
    return NextResponse.json({ success: true, data: follows });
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
          code: "FOLLOW_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = bodySchema.parse(await request.json());
    const valid = await assertFollowTarget(body.targetType, body.targetId);
    if (!valid.success) {
      return NextResponse.json(valid, { status: 404 });
    }

    const result = await toggleFollow({
      userId: user.id,
      targetType: body.targetType,
      targetId: body.targetId,
    });

    if (result.success) {
      trackEngagementAnalytics({
        event: result.data.following ? "follow_created" : "follow_removed",
        targetType: body.targetType,
        targetId: body.targetId,
      });
      if (result.data.following && body.targetType === "USER") {
        void trackServerEvent({
          event: "creator_followed",
          distinctId: user.id,
          properties: { source: "follows_api" },
        });
        void import("@/features/creator/server")
          .then((mod) => mod.recomputeCreatorReputation(body.targetId))
          .catch(() => undefined);
      }
    }

    const followers = await countFollowers(body.targetType, body.targetId);
    return NextResponse.json(
      result.success
        ? { success: true, data: { ...result.data, followers } }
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
        { status: 401 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "FOLLOW_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
