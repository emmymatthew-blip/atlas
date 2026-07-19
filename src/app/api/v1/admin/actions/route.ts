import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError } from "@/lib/auth";
import {
  hideDiscovery,
  requireAdmin,
  resolveReport,
  reviewBusiness,
  suspendUser,
} from "@/features/admin/services";

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("hide_discovery"),
    discoveryId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("suspend_user"),
    userId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("review_business"),
    businessId: z.string().uuid(),
    verificationStatus: z.enum(["UNVERIFIED", "PENDING", "VERIFIED"]),
  }),
  z.object({
    action: z.literal("resolve_report"),
    reportId: z.string().uuid(),
    status: z.enum(["RESOLVED", "DISMISSED"]),
  }),
]);

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = schema.parse(await request.json());

    if (body.action === "hide_discovery") {
      const result = await hideDiscovery({
        adminId: admin.id,
        discoveryId: body.discoveryId,
      });
      return NextResponse.json(result, { status: result.success ? 200 : 404 });
    }

    if (body.action === "suspend_user") {
      const result = await suspendUser({
        adminId: admin.id,
        userId: body.userId,
      });
      return NextResponse.json(result, { status: result.success ? 200 : 404 });
    }

    if (body.action === "review_business") {
      const result = await reviewBusiness({
        adminId: admin.id,
        businessId: body.businessId,
        verificationStatus: body.verificationStatus,
      });
      return NextResponse.json(result, { status: result.success ? 200 : 404 });
    }

    const result = await resolveReport({
      adminId: admin.id,
      reportId: body.reportId,
      status: body.status,
    });
    return NextResponse.json(result, { status: result.success ? 200 : 404 });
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
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "ADMIN_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
