import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { uploadDiscoveryMedia } from "@/features/media";
import { mediaUploadSchema } from "@/features/media/schemas";

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "file is required", code: "VALIDATION_ERROR" },
        },
        { status: 422 },
      );
    }

    const meta = mediaUploadSchema.parse({
      bucket: form.get("bucket") ?? "discoveries",
      sortOrder: form.get("sortOrder") ?? 0,
    });

    const result = await uploadDiscoveryMedia({
      userId: user.id,
      file,
      bucket: meta.bucket,
      sortOrder: meta.sortOrder,
    });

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

    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Upload failed",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
