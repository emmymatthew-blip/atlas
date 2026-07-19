import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export async function listLocations(
  limit = 50,
  input?: { q?: string | null },
) {
  const q = input?.q?.trim();
  const where: Prisma.LocationWhereInput = q
    ? {
        OR: [
          { city: { contains: q, mode: "insensitive" } },
          { district: { contains: q, mode: "insensitive" } },
          { region: { contains: q, mode: "insensitive" } },
          { country: { contains: q, mode: "insensitive" } },
          { address: { contains: q, mode: "insensitive" } },
          { formattedAddress: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  return prisma.location.findMany({
    where,
    orderBy: [{ country: "asc" }, { city: "asc" }, { district: "asc" }],
    take: limit,
  });
}

export async function listPlaces(
  limit = 50,
  input?: { q?: string | null; locationId?: string | null },
) {
  const q = input?.q?.trim();
  const where: Prisma.PlaceWhereInput = {
    deletedAt: null,
    ...(input?.locationId ? { locationId: input.locationId } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { placeType: { contains: q, mode: "insensitive" } },
            { formattedAddress: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return prisma.place.findMany({
    where,
    orderBy: { name: "asc" },
    take: limit,
    include: {
      location: {
        select: { city: true, district: true, country: true },
      },
    },
  });
}

export async function findLocationByToken(token: string) {
  const value = token.trim();
  if (!value) return null;

  const asUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );

  if (asUuid) {
    return prisma.location.findFirst({ where: { id: value } });
  }

  return prisma.location.findFirst({
    where: {
      OR: [
        { city: { equals: value, mode: "insensitive" } },
        { city: { contains: value, mode: "insensitive" } },
        { district: { contains: value, mode: "insensitive" } },
        { country: { contains: value, mode: "insensitive" } },
      ],
    },
    orderBy: { city: "asc" },
  });
}

export async function updateUserLocationPreference(input: {
  userId: string;
  locationId: string | null;
}) {
  return prisma.profile.update({
    where: { userId: input.userId },
    data: { locationId: input.locationId },
  });
}
