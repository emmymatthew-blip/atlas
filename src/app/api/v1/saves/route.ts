import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { toggleSave, isSaved, listSavedItems } from "@/features/interactions/services";
import { trackEngagementAnalytics } from "@/features/interactions/utils/analytics";
import { trackServerEvent } from "@/features/analytics/server";

const bodySchema = z.object({
  targetType: z.enum(["DISCOVERY", "BUSINESS"]),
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
      const saved = await isSaved({
        userId: user.id,
        targetType: parsed.targetType,
        targetId: parsed.targetId,
      });
      return NextResponse.json({ success: true, data: { saved } });
    }

    const items = await listSavedItems(user.id);
    return NextResponse.json({ success: true, data: items });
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
          code: "SAVE_ERROR",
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
    const result = await toggleSave({
      userId: user.id,
      targetType: body.targetType,
      targetId: body.targetId,
    });

    if (result.success) {
      trackEngagementAnalytics({
        event: result.data.saved
          ? "saved_discovery"
          : "removed_saved_discovery",
        targetType: body.targetType,
        targetId: body.targetId,
      });
      if (result.data.saved && body.targetType === "DISCOVERY") {
        void trackServerEvent({
          event: "discovery_saved",
          distinctId: user.id,
          properties: {
            discovery_id: body.targetId,
            source: "saves_api",
          },
        });
        void trackServerEvent({
          event: "creator_discovery_saved",
          distinctId: user.id,
          properties: {
            discovery_id: body.targetId,
            source: "saves_api",
          },
        });
        void import("@/lib/prisma")
          .then(async ({ prisma }) => {
            const discovery = await prisma.discovery.findUnique({
              where: { id: body.targetId },
              select: { creatorId: true },
            });
            if (!discovery) return;
            const { recomputeCreatorReputation } = await import(
              "@/features/creator/server"
            );
            await recomputeCreatorReputation(discovery.creatorId);
          })
          .catch(() => undefined);
      }
    }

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
          code: "SAVE_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
