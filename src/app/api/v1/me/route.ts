import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, getCurrentUser, ensurePublicUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { marketByCountryCode } from "@/features/locale";

const localePatchSchema = z.object({
  countryCode: z
    .string()
    .trim()
    .length(2)
    .transform((v) => v.toUpperCase())
    .optional()
    .nullable(),
  preferredCurrency: z
    .string()
    .trim()
    .length(3)
    .transform((v) => v.toUpperCase())
    .optional(),
  language: z.string().trim().min(2).max(10).optional(),
  timezone: z.string().trim().min(3).max(64).optional(),
  locationId: z.string().uuid().optional().nullable(),
  displayName: z.string().trim().min(1).max(80).optional().nullable(),
});

/**
 * GET /api/v1/me
 * Returns the authenticated public user + profile (incl. locale prefs).
 */
export async function GET() {
  try {
    let user = await getCurrentUser();

    if (!user) {
      user = await ensurePublicUser();
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        status: user.status,
        profile: user.profile,
      },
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

    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Unexpected error",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/v1/me
 * Update locale / profile preferences for mobile + web clients.
 */
export async function PATCH(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = localePatchSchema.parse(await request.json());

    let preferredCurrency = body.preferredCurrency;
    let language = body.language;
    let timezone = body.timezone;

    if (body.countryCode && (!preferredCurrency || !language || !timezone)) {
      const market = marketByCountryCode(body.countryCode);
      preferredCurrency = preferredCurrency ?? market.currency;
      language = language ?? market.language;
      timezone = timezone ?? market.timezone;
    }

    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        countryCode: body.countryCode ?? null,
        preferredCurrency: preferredCurrency ?? "NGN",
        language: language ?? "en",
        timezone: timezone ?? "Africa/Lagos",
        locationId: body.locationId ?? null,
        displayName: body.displayName ?? null,
      },
      update: {
        ...(body.countryCode !== undefined
          ? { countryCode: body.countryCode }
          : {}),
        ...(preferredCurrency !== undefined
          ? { preferredCurrency }
          : {}),
        ...(language !== undefined ? { language } : {}),
        ...(timezone !== undefined ? { timezone } : {}),
        ...(body.locationId !== undefined
          ? { locationId: body.locationId }
          : {}),
        ...(body.displayName !== undefined
          ? { displayName: body.displayName }
          : {}),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        status: user.status,
        profile,
      },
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
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Could not update profile",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 422 },
    );
  }
}
