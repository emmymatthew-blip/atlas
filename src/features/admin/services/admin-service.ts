import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type { AuditAction, ReportReason, ReportTargetType } from "@/generated/prisma/client";
import { AuthError, requireRole } from "@/lib/auth";
import { fail, ok, type ServiceResult } from "@/services";

export async function requireAdmin() {
  return requireRole(["ADMIN"]);
}

export async function createAuditLog(input: {
  actorId: string;
  action: AuditAction;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}) {
  return prisma.auditLog.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      metadata: (input.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
    },
  });
}

export async function createReport(input: {
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  details?: string | null;
}) {
  const report = await prisma.report.create({
    data: {
      reporterId: input.reporterId,
      targetType: input.targetType,
      targetId: input.targetId,
      reason: input.reason,
      details: input.details?.slice(0, 1000) ?? null,
    },
  });
  return ok(report);
}

export async function listReports(status?: "OPEN" | "REVIEWING" | "RESOLVED" | "DISMISSED") {
  await requireAdmin();
  return prisma.report.findMany({
    where: {
      ...(status ? { status } : {}),
    },
    include: {
      reporter: {
        select: { id: true, email: true, username: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function resolveReport(input: {
  adminId: string;
  reportId: string;
  status: "RESOLVED" | "DISMISSED";
}) {
  await requireAdmin();
  const report = await prisma.report.findFirst({ where: { id: input.reportId } });
  if (!report) return fail("Report not found", "NOT_FOUND");

  const updated = await prisma.report.update({
    where: { id: input.reportId },
    data: {
      status: input.status,
      resolvedAt: new Date(),
      resolvedBy: input.adminId,
    },
  });

  await createAuditLog({
    actorId: input.adminId,
    action: input.status === "RESOLVED" ? "RESOLVE_REPORT" : "DISMISS_REPORT",
    targetType: "REPORT",
    targetId: report.id,
    metadata: { previousStatus: report.status },
  });

  return ok(updated);
}

export async function hideDiscovery(input: {
  adminId: string;
  discoveryId: string;
}) {
  await requireAdmin();
  const discovery = await prisma.discovery.findFirst({
    where: { id: input.discoveryId, deletedAt: null },
  });
  if (!discovery) return fail("Discovery not found", "NOT_FOUND");

  await prisma.discovery.update({
    where: { id: input.discoveryId },
    data: {
      visibility: "PRIVATE",
      status: "ARCHIVED",
    },
  });

  await createAuditLog({
    actorId: input.adminId,
    action: "HIDE_DISCOVERY",
    targetType: "DISCOVERY",
    targetId: input.discoveryId,
  });

  return ok({ id: input.discoveryId, hidden: true });
}

export async function suspendUser(input: {
  adminId: string;
  userId: string;
}) {
  await requireAdmin();
  if (input.adminId === input.userId) {
    throw new AuthError("Cannot suspend yourself.", "FORBIDDEN");
  }

  const user = await prisma.user.findFirst({
    where: { id: input.userId, deletedAt: null },
  });
  if (!user) return fail("User not found", "NOT_FOUND");
  if (user.role === "ADMIN") {
    throw new AuthError("Cannot suspend another admin.", "FORBIDDEN");
  }

  await prisma.user.update({
    where: { id: input.userId },
    data: { status: "SUSPENDED" },
  });

  await createAuditLog({
    actorId: input.adminId,
    action: "SUSPEND_USER",
    targetType: "USER",
    targetId: input.userId,
  });

  return ok({ id: input.userId, suspended: true });
}

export async function reviewBusiness(input: {
  adminId: string;
  businessId: string;
  verificationStatus?: "UNVERIFIED" | "PENDING" | "VERIFIED";
}) {
  await requireAdmin();
  const business = await prisma.business.findFirst({
    where: { id: input.businessId, deletedAt: null },
  });
  if (!business) return fail("Business not found", "NOT_FOUND");

  const verificationStatus = input.verificationStatus ?? "PENDING";
  await prisma.business.update({
    where: { id: input.businessId },
    data: {
      verificationStatus,
      verified: verificationStatus === "VERIFIED",
    },
  });

  await createAuditLog({
    actorId: input.adminId,
    action:
      verificationStatus === "VERIFIED" ? "VERIFY_BUSINESS" : "REVIEW_BUSINESS",
    targetType: "BUSINESS",
    targetId: input.businessId,
    metadata: { verificationStatus },
  });

  return ok({ id: input.businessId, verificationStatus });
}

export async function getAdminOverview() {
  await requireAdmin();
  const { getPlatformMetrics } = await import("@/features/analytics/services/metrics-service");
  const [metrics, openReports, recentAudit, users, businesses, discoveries] =
    await Promise.all([
      getPlatformMetrics(),
      prisma.report.count({ where: { status: "OPEN" } }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          actor: { select: { email: true, username: true } },
        },
      }),
      prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 30,
        select: {
          id: true,
          email: true,
          username: true,
          role: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.business.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 30,
        select: {
          id: true,
          name: true,
          slug: true,
          verificationStatus: true,
          verified: true,
          createdAt: true,
        },
      }),
      prisma.discovery.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 30,
        select: {
          id: true,
          title: true,
          type: true,
          status: true,
          visibility: true,
          createdAt: true,
        },
      }),
    ]);

  return {
    metrics,
    openReports,
    recentAudit,
    users,
    businesses,
    discoveries,
  };
}
