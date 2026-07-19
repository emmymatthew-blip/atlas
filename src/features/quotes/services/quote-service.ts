import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { fail, ok, type ServiceResult } from "@/services";
import { createNotification } from "@/features/notifications/services/notification-service";
import type {
  QuoteRequestCreateInput,
  QuoteSendInput,
} from "@/features/quotes/schemas";
import { budgetFromOption } from "@/features/quotes/utils/service-questions";
import type { QuoteRequestWithRelations } from "@/features/quotes/types";

const requestInclude = {
  answers: { orderBy: { sortOrder: "asc" as const } },
  attachments: { orderBy: { sortOrder: "asc" as const } },
  quotes: {
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" as const },
  },
  business: {
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      whatsapp: true,
      verified: true,
    },
  },
  discovery: {
    select: {
      id: true,
      title: true,
      type: true,
      quoteEnabled: true,
      pricingType: true,
      media: {
        orderBy: { sortOrder: "asc" as const },
        take: 3,
        select: { url: true, thumbnailUrl: true, type: true },
      },
    },
  },
  serviceCategory: { select: { id: true, name: true, slug: true } },
  location: { select: { id: true, city: true, country: true } },
  customer: {
    select: {
      id: true,
      username: true,
      avatarUrl: true,
      profile: { select: { displayName: true } },
    },
  },
  provider: {
    select: {
      id: true,
      username: true,
      avatarUrl: true,
      profile: { select: { displayName: true } },
    },
  },
} satisfies Prisma.QuoteRequestInclude;

function canAccess(
  row: { customerId: string; providerId: string; businessId: string | null },
  userId: string,
  ownedBusinessIds: string[],
) {
  return (
    row.customerId === userId ||
    row.providerId === userId ||
    (row.businessId != null && ownedBusinessIds.includes(row.businessId))
  );
}

async function ownedBusinessIdsFor(userId: string) {
  const rows = await prisma.business.findMany({
    where: { ownerId: userId, deletedAt: null },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

export async function listQuoteQuestions(options?: {
  categorySlug?: string | null;
  discoveryId?: string | null;
}) {
  const discoveryId = options?.discoveryId;
  const categorySlug = options?.categorySlug;

  if (discoveryId) {
    const discoveryRows = await prisma.quoteQuestion.findMany({
      where: { active: true, discoveryId },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    if (discoveryRows.length > 0) {
      return ok(discoveryRows);
    }
  }

  const rows = await prisma.quoteQuestion.findMany({
    where: {
      active: true,
      discoveryId: null,
      OR: categorySlug
        ? [{ categorySlug }, { categorySlug: null }]
        : [{ categorySlug: null }],
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return ok(rows);
}

export async function createQuoteRequest(
  customerId: string,
  input: QuoteRequestCreateInput,
): Promise<ServiceResult<QuoteRequestWithRelations>> {
  const discovery = await prisma.discovery.findFirst({
    where: {
      id: input.discoveryId,
      deletedAt: null,
      status: "PUBLISHED",
      type: "SERVICE",
    },
    select: {
      id: true,
      title: true,
      type: true,
      quoteEnabled: true,
      businessId: true,
      categoryId: true,
      creatorId: true,
      business: { select: { id: true, ownerId: true, name: true } },
    },
  });

  if (!discovery) {
    return fail("Service not found.", "DISCOVERY_NOT_FOUND");
  }
  if (!discovery.quoteEnabled) {
    return fail(
      "This service does not accept quote requests.",
      "QUOTES_DISABLED",
    );
  }

  const providerId = discovery.business?.ownerId ?? discovery.creatorId;
  if (providerId === customerId) {
    return fail("You cannot request a quote on your own service.", "FORBIDDEN");
  }

  const budget = budgetFromOption(input.budgetOption ?? null);

  const created = await prisma.quoteRequest.create({
    data: {
      customerId,
      providerId,
      businessId: discovery.businessId ?? discovery.business?.id ?? null,
      discoveryId: discovery.id,
      serviceCategoryId: discovery.categoryId ?? null,
      title: input.title,
      description: input.description,
      projectDate: input.projectDate ?? null,
      locationId: input.locationId ?? null,
      locationText: input.locationText ?? null,
      timeline: input.timeline ?? null,
      budgetMin:
        budget.budgetMin == null ? null : new Prisma.Decimal(budget.budgetMin),
      budgetMax:
        budget.budgetMax == null ? null : new Prisma.Decimal(budget.budgetMax),
      budgetLabel: budget.budgetLabel,
      currency: input.currency,
      status: "REQUESTED",
      answers: {
        create: input.answers.map((a, index) => ({
          questionId: a.questionId ?? null,
          questionKey: a.questionKey,
          questionLabel: a.questionLabel,
          answer: a.answer,
          sortOrder: a.sortOrder ?? index,
        })),
      },
      attachments: {
        create: input.attachments.map((file, index) => ({
          url: file.url,
          type: file.type,
          thumbnailUrl: file.thumbnailUrl ?? null,
          fileName: file.fileName ?? null,
          mimeType: file.mimeType ?? null,
          sizeBytes: file.sizeBytes ?? null,
          sortOrder: file.sortOrder ?? index,
        })),
      },
    },
    include: requestInclude,
  });

  if (discovery.businessId) {
    await prisma.businessLead.create({
      data: {
        businessId: discovery.businessId,
        discoveryId: discovery.id,
        userId: customerId,
        type: "QUOTE_REQUEST",
        metadata: { quoteRequestId: created.id, title: created.title },
      },
    });
  }

  void createNotification({
    userId: providerId,
    type: "QUOTE_REQUEST",
    title: "New quote request",
    message: `Someone requested a quote for “${discovery.title}”.`,
    data: {
      quoteRequestId: created.id,
      discoveryId: discovery.id,
      businessId: discovery.businessId,
    },
    dedupeWindowMs: 60_000,
  });

  return ok(created as QuoteRequestWithRelations);
}

export async function listCustomerQuoteRequests(customerId: string) {
  const rows = await prisma.quoteRequest.findMany({
    where: { customerId, deletedAt: null },
    include: requestInclude,
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return ok(rows as QuoteRequestWithRelations[]);
}

export async function listProviderQuoteInbox(
  userId: string,
  businessId?: string | null,
) {
  const owned = await ownedBusinessIdsFor(userId);
  const rows = await prisma.quoteRequest.findMany({
    where: {
      deletedAt: null,
      OR: [
        { providerId: userId },
        ...(owned.length ? [{ businessId: { in: owned } }] : []),
        ...(businessId && owned.includes(businessId)
          ? [{ businessId }]
          : []),
      ],
    },
    include: requestInclude,
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return ok(rows as QuoteRequestWithRelations[]);
}

export async function getQuoteRequest(
  userId: string,
  requestId: string,
  options?: { markViewed?: boolean },
): Promise<ServiceResult<QuoteRequestWithRelations>> {
  const row = await prisma.quoteRequest.findFirst({
    where: { id: requestId, deletedAt: null },
    include: requestInclude,
  });
  if (!row) return fail("Quote request not found.", "NOT_FOUND");

  const owned = await ownedBusinessIdsFor(userId);
  if (!canAccess(row, userId, owned)) {
    return fail("Not authorized.", "FORBIDDEN");
  }

  if (
    options?.markViewed &&
    row.status === "REQUESTED" &&
    (row.providerId === userId ||
      (row.businessId != null && owned.includes(row.businessId)))
  ) {
    const updated = await prisma.quoteRequest.update({
      where: { id: row.id },
      data: { status: "VIEWED" },
      include: requestInclude,
    });
    return ok(updated as QuoteRequestWithRelations);
  }

  return ok(row as QuoteRequestWithRelations);
}

export async function sendQuote(
  providerId: string,
  requestId: string,
  input: QuoteSendInput,
): Promise<ServiceResult<QuoteRequestWithRelations>> {
  const request = await prisma.quoteRequest.findFirst({
    where: { id: requestId, deletedAt: null },
    select: {
      id: true,
      customerId: true,
      providerId: true,
      businessId: true,
      title: true,
      status: true,
      discovery: { select: { title: true } },
    },
  });
  if (!request) return fail("Quote request not found.", "NOT_FOUND");

  const owned = await ownedBusinessIdsFor(providerId);
  const allowed =
    request.providerId === providerId ||
    (request.businessId != null && owned.includes(request.businessId));
  if (!allowed) return fail("Not authorized.", "FORBIDDEN");

  if (
    request.status === "CUSTOMER_ACCEPTED" ||
    request.status === "CUSTOMER_DECLINED" ||
    request.status === "EXPIRED" ||
    request.status === "COMPLETED"
  ) {
    return fail("This request can no longer receive quotes.", "REQUEST_CLOSED");
  }

  const discount = input.discount ?? 0;
  const total = input.total;

  await prisma.$transaction(async (tx) => {
    await tx.quote.create({
      data: {
        quoteRequestId: request.id,
        providerId,
        businessId: request.businessId,
        title: input.title,
        description: input.description,
        subtotal: new Prisma.Decimal(input.subtotal),
        discount: discount ? new Prisma.Decimal(discount) : null,
        total: new Prisma.Decimal(total),
        currency: input.currency,
        lineItems: input.lineItems
          ? (input.lineItems as Prisma.InputJsonValue)
          : undefined,
        notes: input.notes ?? null,
        validUntil: input.validUntil ?? null,
        status: "SENT",
      },
    });
    await tx.quoteRequest.update({
      where: { id: request.id },
      data: { status: "QUOTE_SENT" },
    });
  });

  void createNotification({
    userId: request.customerId,
    type: "QUOTE_RECEIVED",
    title: "You received a quote",
    message: `A quote was sent for “${request.discovery.title}”.`,
    data: { quoteRequestId: request.id },
    dedupeWindowMs: 60_000,
  });

  return getQuoteRequest(providerId, requestId);
}

export async function acceptQuote(
  customerId: string,
  quoteId: string,
): Promise<ServiceResult<QuoteRequestWithRelations>> {
  const quote = await prisma.quote.findFirst({
    where: { id: quoteId, deletedAt: null },
    include: {
      quoteRequest: true,
      business: { select: { ownerId: true, name: true, whatsapp: true } },
    },
  });
  if (!quote) return fail("Quote not found.", "NOT_FOUND");
  if (quote.quoteRequest.customerId !== customerId) {
    return fail("Not authorized.", "FORBIDDEN");
  }
  if (quote.status === "ACCEPTED") {
    return getQuoteRequest(customerId, quote.quoteRequestId);
  }
  if (quote.status !== "SENT") {
    return fail("This quote cannot be accepted.", "QUOTE_CLOSED");
  }

  await prisma.$transaction(async (tx) => {
    await tx.quote.update({
      where: { id: quote.id },
      data: { status: "ACCEPTED" },
    });
    await tx.quote.updateMany({
      where: {
        quoteRequestId: quote.quoteRequestId,
        id: { not: quote.id },
        deletedAt: null,
        status: { in: ["SENT", "DRAFT"] },
      },
      data: { status: "DECLINED" },
    });
    await tx.quoteRequest.update({
      where: { id: quote.quoteRequestId },
      data: { status: "CUSTOMER_ACCEPTED" },
    });
  });

  void createNotification({
    userId: quote.quoteRequest.providerId,
    type: "QUOTE_ACCEPTED",
    title: "Quote accepted",
    message: `Your quote for “${quote.title}” was accepted.`,
    data: {
      quoteId: quote.id,
      quoteRequestId: quote.quoteRequestId,
    },
    dedupeWindowMs: 60_000,
  });

  return getQuoteRequest(customerId, quote.quoteRequestId);
}

export async function declineQuote(
  customerId: string,
  quoteId: string,
): Promise<ServiceResult<QuoteRequestWithRelations>> {
  const quote = await prisma.quote.findFirst({
    where: { id: quoteId, deletedAt: null },
    include: { quoteRequest: true },
  });
  if (!quote) return fail("Quote not found.", "NOT_FOUND");
  if (quote.quoteRequest.customerId !== customerId) {
    return fail("Not authorized.", "FORBIDDEN");
  }
  if (quote.status !== "SENT") {
    return fail("This quote cannot be declined.", "QUOTE_CLOSED");
  }

  await prisma.$transaction(async (tx) => {
    await tx.quote.update({
      where: { id: quote.id },
      data: { status: "DECLINED" },
    });
    const remaining = await tx.quote.count({
      where: {
        quoteRequestId: quote.quoteRequestId,
        deletedAt: null,
        status: "SENT",
        id: { not: quote.id },
      },
    });
    if (remaining === 0) {
      await tx.quoteRequest.update({
        where: { id: quote.quoteRequestId },
        data: { status: "CUSTOMER_DECLINED" },
      });
    }
  });

  void createNotification({
    userId: quote.quoteRequest.providerId,
    type: "QUOTE_DECLINED",
    title: "Quote declined",
    message: `A customer declined your quote for “${quote.title}”.`,
    data: {
      quoteId: quote.id,
      quoteRequestId: quote.quoteRequestId,
    },
    dedupeWindowMs: 60_000,
  });

  return getQuoteRequest(customerId, quote.quoteRequestId);
}

export async function getQuoteMetrics(userId: string, businessId?: string) {
  const owned = await ownedBusinessIdsFor(userId);
  const where: Prisma.QuoteRequestWhereInput = {
    deletedAt: null,
    OR: [
      { providerId: userId },
      ...(owned.length ? [{ businessId: { in: owned } }] : []),
      ...(businessId && owned.includes(businessId) ? [{ businessId }] : []),
    ],
  };

  const [total, sent, accepted, quotes] = await Promise.all([
    prisma.quoteRequest.count({ where }),
    prisma.quoteRequest.count({
      where: { ...where, status: { in: ["QUOTE_SENT", "CUSTOMER_ACCEPTED", "CUSTOMER_DECLINED", "COMPLETED"] } },
    }),
    prisma.quoteRequest.count({
      where: { ...where, status: "CUSTOMER_ACCEPTED" },
    }),
    prisma.quote.findMany({
      where: {
        deletedAt: null,
        status: { in: ["SENT", "ACCEPTED"] },
        OR: [
          { providerId: userId },
          ...(owned.length ? [{ businessId: { in: owned } }] : []),
        ],
      },
      select: { total: true, createdAt: true, quoteRequest: { select: { createdAt: true } } },
      take: 200,
    }),
  ]);

  const avgValue =
    quotes.length === 0
      ? 0
      : quotes.reduce((sum, q) => sum + Number(q.total), 0) / quotes.length;

  const responseSamples = quotes
    .map((q) => q.createdAt.getTime() - q.quoteRequest.createdAt.getTime())
    .filter((ms) => ms >= 0);
  const avgResponseMs =
    responseSamples.length === 0
      ? null
      : responseSamples.reduce((a, b) => a + b, 0) / responseSamples.length;

  return ok({
    requestCount: total,
    quotesSent: sent,
    accepted,
    conversionRate: sent === 0 ? 0 : accepted / sent,
    averageQuoteValue: avgValue,
    averageResponseHours:
      avgResponseMs == null ? null : avgResponseMs / (1000 * 60 * 60),
  });
}
