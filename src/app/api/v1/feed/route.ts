import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/auth";
import { getFeedPage } from "@/features/feed/services";
import { serializeForClient } from "@/lib/serialize";

const querySchema = z.object({
  cursor: z.string().optional().nullable(),
  limit: z.coerce.number().int().min(1).max(20).default(8),
  category: z.string().uuid().optional().nullable(),
  location: z.string().uuid().optional().nullable(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = querySchema.parse({
      cursor: searchParams.get("cursor"),
      limit: searchParams.get("limit") ?? 8,
      category: searchParams.get("category"),
      location: searchParams.get("location"),
    });

    const auth = await getAuthUser();
    const page = await getFeedPage({
      cursor: parsed.cursor,
      limit: parsed.limit,
      categoryId: parsed.category,
      locationId: parsed.location,
      userId: auth?.id,
    });

    return NextResponse.json({
      success: true,
      data: serializeForClient({
        discoveries: page.discoveries,
        nextCursor: page.nextCursor,
        hasMore: page.hasMore,
      }),
    });
  } catch (error) {
    const message = formatFeedError(error);
    return NextResponse.json(
      {
        success: false,
        error: {
          message,
          code: "FEED_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

function formatFeedError(error: unknown) {
  if (!(error instanceof Error)) return "Failed to load feed";

  const nested =
    typeof error === "object" &&
    error !== null &&
    "cause" in error &&
    error.cause instanceof Error
      ? error.cause.message
      : null;

  const raw = [error.message, nested].filter(Boolean).join(" — ");

  if (
    /ECONNREFUSED|Can't reach database|Connection refused|connect ECONNREFUSED|P1001|timeout expired/i.test(
      raw,
    )
  ) {
    return "Database unavailable. Check DATABASE_URL / DIRECT_URL and that Supabase is reachable, then run db push or migrations.";
  }

  if (/does not exist|P2021|P2022/i.test(raw)) {
    return "Database schema is out of date. Run `npx prisma db push` (or migrate deploy), then seed.";
  }

  if (/SSL|self-signed certificate|certificate/i.test(raw)) {
    return "Database TLS connection failed. Verify Supabase pooler URL and app Prisma SSL settings.";
  }

  // Prisma often embeds a long client stack — keep a short, readable line.
  const compact = raw
    .replace(/Invalid `[\s\S]*?` (?:invocation in|in)[\s\S]*/i, "Database query failed.")
    .replace(/\s+/g, " ")
    .trim();

  return compact.slice(0, 240) || "Failed to load feed";
}
