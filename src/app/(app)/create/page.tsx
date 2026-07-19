import { redirect } from "next/navigation";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorState } from "@/components/common";
import { CreateDiscoveryWizard } from "@/features/discovery/components/create-discovery-wizard";

export const metadata = {
  title: "Create",
};

export default async function CreatePage() {
  let user;
  try {
    user = await ensurePublicUser();
  } catch (error) {
    if (error instanceof AuthError) {
      redirect(`/login?next=${encodeURIComponent("/create")}`);
    }
    return (
      <ErrorState
        title="Create is unavailable"
        message={
          error instanceof Error
            ? error.message
            : "Could not load the creation form."
        }
      />
    );
  }

  let locations: Awaited<ReturnType<typeof prisma.location.findMany>> = [];
  let places: Awaited<ReturnType<typeof prisma.place.findMany>> = [];
  let businesses: Array<{
    id: string;
    name: string;
    ownerId: string;
    whatsapp: string | null;
  }> = [];
  let loadError: string | null = null;

  try {
    // Categories load on-demand in CategoryPicker (tree API) — avoid
    // blocking create on the full taxonomy payload.
    [locations, places, businesses] = await Promise.all([
      prisma.location.findMany({
        orderBy: [{ country: "asc" }, { city: "asc" }],
        take: 50,
      }),
      prisma.place.findMany({
        where: { deletedAt: null },
        orderBy: { name: "asc" },
        take: 50,
      }),
      prisma.business.findMany({
        where: { deletedAt: null, ownerId: user.id },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          ownerId: true,
          whatsapp: true,
        },
      }),
    ]);
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : "Could not load the creation form. Check database connection.";
  }

  if (loadError) {
    return <ErrorState title="Create is unavailable" message={loadError} />;
  }

  return (
    <CreateDiscoveryWizard
      currentUserId={user.id}
      categories={[]}
      locations={locations.map((item) => ({
        id: item.id,
        city: item.city,
        country: item.country,
        district: item.district,
      }))}
      places={places.map((item) => ({
        id: item.id,
        name: item.name,
        locationId: item.locationId,
        placeType: item.placeType,
        description: item.description,
      }))}
      businesses={businesses.map((item) => ({
        id: item.id,
        name: item.name,
        ownerId: item.ownerId,
        whatsapp: item.whatsapp,
      }))}
    />
  );
}
