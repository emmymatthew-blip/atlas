/**
 * Location preference + list helpers.
 * Persistence lives in LocationRepository; this file keeps stable imports.
 */

import { LocationRepository } from "@/features/location/repositories/location-repository";

export async function listLocations(
  limit = 50,
  input?: { q?: string | null },
) {
  return LocationRepository.searchAtlasLocations(limit, input);
}

export async function listPlaces(
  limit = 50,
  input?: { q?: string | null; locationId?: string | null },
) {
  return LocationRepository.searchAtlasPlaces(limit, input);
}

export async function findLocationByToken(token: string) {
  return LocationRepository.findLocationByToken(token);
}

export async function updateUserLocationPreference(input: {
  userId: string;
  locationId: string | null;
}) {
  return LocationRepository.updateUserLocationPreference(input);
}
