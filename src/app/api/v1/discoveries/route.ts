import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser, getAuthUser } from "@/lib/auth";
import {
  createDiscovery,
  listDiscoveriesForFeed,
} from "@/features/discovery/services";
import { DiscoveryCreateSchema } from "@/features/discovery/schemas";
import { trackServerEvent } from "@/features/analytics/server";

export async function GET() {
  try {
    const items = await listDiscoveriesForFeed(20);
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to list discoveries",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    await getAuthUser();
    const user = await ensurePublicUser();
    const body = await request.json();
    const input = DiscoveryCreateSchema.parse(body);
    const result = await createDiscovery(user.id, input);

    if (result.success && result.data) {
      void trackServerEvent({
        event: "discovery_created",
        distinctId: user.id,
        properties: {
          discovery_id: result.data.id,
          discovery_type: result.data.type,
          business_id: result.data.businessId ?? undefined,
          source: "discoveries_api",
        },
      });
      if (
        ["GUIDE", "RECOMMENDATION", "LIST", "LOCAL_TIP", "POST"].includes(
          result.data.type,
        )
      ) {
        void trackServerEvent({
          event: "creator_discovery_created",
          distinctId: user.id,
          properties: {
            discovery_id: result.data.id,
            discovery_type: result.data.type,
            source: "discoveries_api",
          },
        });
        void import("@/features/creator/server")
          .then((mod) => mod.recomputeCreatorReputation(user.id))
          .catch(() => undefined);
      }
      if (result.data.type === "SERVICE") {
        void trackServerEvent({
          event: "service_created",
          distinctId: user.id,
          properties: {
            discovery_id: result.data.id,
            discovery_type: "SERVICE",
            business_id: result.data.businessId ?? undefined,
            category_id: result.data.categoryId ?? undefined,
            pricing_type: result.data.pricingType ?? undefined,
            quote_enabled: result.data.quoteEnabled,
            source: "discoveries_api",
          },
        });
        if (result.data.quoteEnabled) {
          void trackServerEvent({
            event: "quote_enabled_service_created",
            distinctId: user.id,
            properties: {
              discovery_id: result.data.id,
              business_id: result.data.businessId ?? undefined,
              pricing_type: result.data.pricingType ?? undefined,
              source: "discoveries_api",
            },
          });
        }
      }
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
        error: {
          message:
            error instanceof Error ? error.message : "Failed to create discovery",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
