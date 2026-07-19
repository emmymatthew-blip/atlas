import { prisma } from "@/lib/prisma";
import type { DevicePlatform } from "@/generated/prisma/client";
import { fail, ok, type ServiceResult } from "@/services";

export type RegisterDeviceInput = {
  userId: string;
  token: string;
  platform: DevicePlatform;
  userAgent?: string | null;
};

/**
 * Upsert a push device token for iOS / Android / Web.
 * Delivery providers (FCM / APNs / Web Push) attach later.
 */
export async function registerDeviceToken(
  input: RegisterDeviceInput,
): Promise<ServiceResult<{ id: string; platform: DevicePlatform }>> {
  try {
    const token = input.token.trim();
    if (token.length < 8 || token.length > 512) {
      return fail("Invalid device token.", "VALIDATION_ERROR");
    }

    const row = await prisma.deviceToken.upsert({
      where: { token },
      create: {
        userId: input.userId,
        token,
        platform: input.platform,
        userAgent: input.userAgent ?? null,
        lastActiveAt: new Date(),
        revokedAt: null,
      },
      update: {
        userId: input.userId,
        platform: input.platform,
        userAgent: input.userAgent ?? null,
        lastActiveAt: new Date(),
        revokedAt: null,
      },
    });

    return ok({ id: row.id, platform: row.platform });
  } catch (error) {
    return fail(
      error instanceof Error ? error.message : "Could not register device",
      "DEVICE_REGISTER_FAILED",
    );
  }
}

export async function revokeDeviceToken(input: {
  userId: string;
  token: string;
}): Promise<ServiceResult<{ revoked: boolean }>> {
  try {
    const result = await prisma.deviceToken.updateMany({
      where: {
        userId: input.userId,
        token: input.token.trim(),
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
    return ok({ revoked: result.count > 0 });
  } catch (error) {
    return fail(
      error instanceof Error ? error.message : "Could not revoke device",
      "DEVICE_REVOKE_FAILED",
    );
  }
}

export async function listActiveDeviceTokens(userId: string) {
  return prisma.deviceToken.findMany({
    where: { userId, revokedAt: null },
    orderBy: { lastActiveAt: "desc" },
    select: {
      id: true,
      platform: true,
      lastActiveAt: true,
      createdAt: true,
    },
  });
}
