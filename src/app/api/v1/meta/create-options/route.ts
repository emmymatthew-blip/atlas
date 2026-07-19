import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Form options for the create wizard.
 */
export async function GET() {
  try {
    // Auth optional for public catalogs, but create flow calls this while signed in.
    try {
      await ensurePublicUser();
    } catch {
      // allow public read of taxonomy
    }

    const [categories, locations, places, businesses] = await Promise.all([
      // Lightweight roots only — full tree comes from /api/v1/categories?tree=1
      prisma.category.findMany({
        where: { isActive: true, parentId: null },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          icon: true,
          color: true,
          parentId: true,
          discoveryTypes: true,
          isPopular: true,
          sortOrder: true,
        },
        take: 80,
      }),
      prisma.location.findMany({
        orderBy: [{ country: "asc" }, { city: "asc" }],
        take: 50,
      }),
      prisma.place.findMany({
        where: { deletedAt: null },
        orderBy: { name: "asc" },
        take: 50,
      }),
      prisma.business.findMany({
        where: { deletedAt: null },
        orderBy: { name: "asc" },
        take: 50,
        select: {
          id: true,
          name: true,
          ownerId: true,
          whatsapp: true,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: { categories, locations, places, businesses },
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
          message:
            error instanceof Error ? error.message : "Failed to load options",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
