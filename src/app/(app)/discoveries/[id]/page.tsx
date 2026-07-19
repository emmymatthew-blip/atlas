import { notFound, redirect } from "next/navigation";
import {
  getDiscovery,
  listSimilarServices,
} from "@/features/discovery/services";
import { discoveryDetailHref } from "@/features/discovery/utils/href";
import { getAuthUser } from "@/lib/auth";
import { DiscoveryDetail } from "@/features/discovery/components/discovery-detail";
import { serializeForClient } from "@/lib/serialize";
import { buildPageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const result = await getDiscovery(id);
  if (!result.success) {
    return { title: "Discovery" };
  }
  const image = result.data.media[0]?.url ?? null;
  return buildPageMetadata({
    title: result.data.title,
    description: result.data.description,
    path: `/discoveries/${result.data.id}`,
    image,
    type: "article",
  });
}

export default async function DiscoveryDetailPage({ params }: PageProps) {
  const { id } = await params;
  const auth = await getAuthUser();
  const result = await getDiscovery(id, { viewerId: auth?.id });

  if (!result.success) {
    notFound();
  }

  const discovery = result.data;
  const typedHref = discoveryDetailHref({
    id: discovery.id,
    type: discovery.type,
  });
  if (typedHref !== `/discoveries/${discovery.id}`) {
    redirect(typedHref);
  }

  const similar =
    discovery.type === "SERVICE"
      ? await listSimilarServices({
          id: discovery.id,
          categoryId: discovery.categoryId,
          locationId: discovery.locationId,
          placeId: discovery.placeId,
        })
      : [];

  return (
    <DiscoveryDetail
      discovery={serializeForClient(discovery)}
      similar={serializeForClient(similar)}
    />
  );
}
