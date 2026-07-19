import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { JobCreateSchema } from "@/features/jobs/schemas";
import { createJob } from "@/features/jobs/services";
import { trackServerEvent } from "@/features/analytics/server";

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = await request.json();
    const input = JobCreateSchema.parse(body);
    const result = await createJob(user.id, input);

    if (result.success) {
      void trackServerEvent({
        event: "discovery_created",
        distinctId: user.id,
        properties: {
          discovery_id: result.data.id,
          discovery_type: "JOB",
        },
      });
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
            error instanceof Error ? error.message : "Failed to create job",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
