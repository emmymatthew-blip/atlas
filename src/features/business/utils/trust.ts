import type { Business } from "@/generated/prisma/client";

/**
 * Business completeness score (0–100) for trust signals foundation.
 */
export function computeCompletenessScore(
  business: Pick<
    Business,
    | "name"
    | "description"
    | "categoryId"
    | "locationId"
    | "whatsapp"
    | "phone"
    | "website"
    | "logoUrl"
    | "coverUrl"
    | "openingHours"
  >,
) {
  const checks = [
    Boolean(business.name),
    Boolean(business.description && business.description.length >= 10),
    Boolean(business.categoryId),
    Boolean(business.locationId),
    Boolean(business.whatsapp),
    Boolean(business.phone),
    Boolean(business.website),
    Boolean(business.logoUrl),
    Boolean(business.coverUrl),
    Boolean(business.openingHours),
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}

export function accountAgeDays(createdAt: Date | string | number) {
  const timestamp = new Date(createdAt).getTime();
  if (Number.isNaN(timestamp)) return 0;
  return Math.max(
    0,
    Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24)),
  );
}

export function buildTrustSignals(
  business: Pick<
    Business,
    | "name"
    | "description"
    | "categoryId"
    | "locationId"
    | "whatsapp"
    | "phone"
    | "website"
    | "logoUrl"
    | "coverUrl"
    | "openingHours"
    | "verified"
    | "verificationStatus"
    | "createdAt"
  > & {
    createdAt: Date | string;
  },
) {
  return {
    verified:
      business.verified || business.verificationStatus === "VERIFIED",
    verificationStatus: business.verificationStatus,
    completenessScore: computeCompletenessScore(business),
    accountAgeDays: accountAgeDays(business.createdAt),
  };
}
