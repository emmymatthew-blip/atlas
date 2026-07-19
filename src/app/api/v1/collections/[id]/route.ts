import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  addDiscoveryToCollection,
  deleteCollection,
  getCollection,
  removeDiscoveryFromCollection,
} from "@/features/interactions/services";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const collection = await getCollection(user.id, id);
    if (!collection) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "Collection not found", code: "NOT_FOUND" },
        },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: collection });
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
          code: "COLLECTION_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

const itemSchema = z.object({
  discoveryId: z.string().uuid(),
  action: z.enum(["add", "remove"]).default("add"),
});

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const body = itemSchema.parse(await request.json());
    const result =
      body.action === "remove"
        ? await removeDiscoveryFromCollection({
            userId: user.id,
            collectionId: id,
            discoveryId: body.discoveryId,
          })
        : await addDiscoveryToCollection({
            userId: user.id,
            collectionId: id,
            discoveryId: body.discoveryId,
          });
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
          code: "COLLECTION_ERROR",
        },
      },
      { status: 400 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const result = await deleteCollection(user.id, id);
    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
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
          code: "COLLECTION_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
