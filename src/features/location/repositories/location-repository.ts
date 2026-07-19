/**
 * LocationRepository — Prisma persistence for Atlas geo entities.
 * GeoService must not talk to Prisma directly.
 */

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ProviderPlaceDetails } from "@/features/location/providers/types";
import { currencyForCountry } from "@/features/location/lib/country-utils";
import { providerIdField, slugify } from "@/features/location/lib/provider-id";
import { timezoneForPersist } from "@/features/location/lib/timezone";
import { haversineKm } from "@/features/location/utils/geo";

export const LocationRepository = {
  async findLocation(id: string) {
    return prisma.location.findUnique({ where: { id } });
  },

  async findPlace(id: string) {
    return prisma.place.findFirst({
      where: { id, deletedAt: null },
      include: { location: true },
    });
  },

  async findLocationByProviderId(
    provider: ProviderPlaceDetails["provider"],
    providerPlaceId: string,
  ) {
    const field = providerIdField(provider);
    if (!field) return null;
    return prisma.location.findFirst({
      where: { [field]: providerPlaceId } as Prisma.LocationWhereInput,
    });
  },

  async findPlaceByProviderId(
    provider: ProviderPlaceDetails["provider"],
    providerPlaceId: string,
  ) {
    const field = providerIdField(provider);
    if (!field) return null;
    return prisma.place.findFirst({
      where: {
        deletedAt: null,
        [field]: providerPlaceId,
      } as Prisma.PlaceWhereInput,
      include: { location: true },
    });
  },

  async searchAtlasLocations(limit = 50, input?: { q?: string | null }) {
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
  },

  async searchAtlasPlaces(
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
  },

  async findLocationByToken(token: string) {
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
  },

  async updateUserLocationPreference(input: {
    userId: string;
    locationId: string | null;
  }) {
    return prisma.profile.update({
      where: { userId: input.userId },
      data: { locationId: input.locationId },
    });
  },

  async upsertLocation(details: ProviderPlaceDetails) {
    const field = providerIdField(details.provider);
    const providerId = details.providerPlaceId;

    const existing = await prisma.location.findFirst({
      where: {
        OR: [
          ...(field && providerId
            ? [{ [field]: providerId } as Prisma.LocationWhereInput]
            : []),
          {
            country: { equals: details.country, mode: "insensitive" },
            city: { equals: details.city, mode: "insensitive" },
            ...(details.district
              ? {
                  district: {
                    equals: details.district,
                    mode: "insensitive" as const,
                  },
                }
              : { district: null }),
          },
        ],
      },
    });

    const centerLat = details.center?.lat ?? details.latitude;
    const centerLng = details.center?.lng ?? details.longitude;
    const isArea = details.kind !== "poi";

    const baseData = {
      region: details.region,
      countryCode: details.countryCode,
      address: details.formattedAddress,
      formattedAddress: details.formattedAddress,
      latitude: centerLat,
      longitude: centerLng,
      viewport: (details.viewport as Prisma.InputJsonValue | null) ?? undefined,
      polygon: (details.polygon as Prisma.InputJsonValue | null) ?? undefined,
      plusCode: details.plusCode,
      currencyCode: currencyForCountry(details.countryCode),
      timezone: timezoneForPersist({
        providerTimezone: details.timezone,
        storedTimezone: null,
        countryCode: details.countryCode,
      }),
      ...(field && isArea && providerId ? { [field]: providerId } : {}),
    };

    if (existing) {
      const existingProviderId = field
        ? (existing[field] as string | null | undefined)
        : null;
      return prisma.location.update({
        where: { id: existing.id },
        data: {
          region: details.region ?? existing.region,
          countryCode: details.countryCode ?? existing.countryCode,
          address: details.formattedAddress ?? existing.address,
          formattedAddress:
            details.formattedAddress ?? existing.formattedAddress,
          latitude: centerLat ?? existing.latitude,
          longitude: centerLng ?? existing.longitude,
          viewport:
            (details.viewport as Prisma.InputJsonValue | null) ??
            (existing.viewport as Prisma.InputJsonValue | null) ??
            undefined,
          polygon:
            (details.polygon as Prisma.InputJsonValue | null) ??
            (existing.polygon as Prisma.InputJsonValue | null) ??
            undefined,
          plusCode: details.plusCode ?? existing.plusCode,
          currencyCode:
            existing.currencyCode ?? currencyForCountry(details.countryCode),
          timezone: timezoneForPersist({
            providerTimezone: details.timezone,
            storedTimezone: existing.timezone,
            countryCode: details.countryCode,
          }),
          ...(field && isArea && providerId && !existingProviderId
            ? { [field]: providerId }
            : {}),
        },
      });
    }

    return prisma.location.create({
      data: {
        country: details.country,
        city: details.city,
        district: details.district,
        ...baseData,
      },
    });
  },

  async upsertPlace(details: ProviderPlaceDetails, locationId: string) {
    const field = providerIdField(details.provider);
    const providerId = details.providerPlaceId;
    const name = details.name ?? details.formattedAddress ?? "Place";

    const existing = field
      ? await prisma.place.findFirst({
          where: { [field]: providerId } as Prisma.PlaceWhereInput,
        })
      : null;

    const data = {
      name,
      locationId,
      formattedAddress: details.formattedAddress,
      rating: details.rating,
      types: details.types,
      website: details.website,
      phone: details.phone,
      openingHours:
        (details.openingHours as Prisma.InputJsonValue | null) ?? undefined,
      latitude: details.latitude,
      longitude: details.longitude,
      placeType: details.types[0] ?? null,
      deletedAt: null,
      ...(field ? { [field]: providerId } : {}),
    };

    if (existing) {
      return prisma.place.update({ where: { id: existing.id }, data });
    }

    const baseSlug = slugify(name) || "place";
    let slug = baseSlug;
    let n = 1;
    while (await prisma.place.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${n++}`;
    }

    return prisma.place.create({
      data: {
        ...data,
        slug,
        description: details.formattedAddress,
      },
    });
  },

  async findNearestAtlasLocation(lat: number, lng: number, maxKm: number) {
    const locations = await prisma.location.findMany({
      where: {
        latitude: { not: null },
        longitude: { not: null },
      },
      take: 200,
    });

    let best: (typeof locations)[number] | null = null;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const loc of locations) {
      if (loc.latitude == null || loc.longitude == null) continue;
      const km = haversineKm(lat, lng, loc.latitude, loc.longitude);
      if (km < bestDist) {
        bestDist = km;
        best = loc;
      }
    }
    if (best && bestDist <= maxKm) return best;
    return null;
  },
};

/** Convenience aliases matching the architecture brief. */
export const findLocation = (id: string) => LocationRepository.findLocation(id);
export const findPlace = (id: string) => LocationRepository.findPlace(id);
export const findLocationByProviderId =
  LocationRepository.findLocationByProviderId;
export const findPlaceByProviderId = LocationRepository.findPlaceByProviderId;
export const upsertLocation = (details: ProviderPlaceDetails) =>
  LocationRepository.upsertLocation(details);
export const upsertPlace = (
  details: ProviderPlaceDetails,
  locationId: string,
) => LocationRepository.upsertPlace(details, locationId);
export const searchAtlasLocations = LocationRepository.searchAtlasLocations;
export const searchAtlasPlaces = LocationRepository.searchAtlasPlaces;
export const findNearestAtlasLocation =
  LocationRepository.findNearestAtlasLocation;
