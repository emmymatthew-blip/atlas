import { notFound } from "next/navigation";
import {
  getCreatorByUsername,
  listCreatorDiscoveries,
  listCreatorPublicCollections,
} from "@/features/creator/server";
import { CreatorProfileView } from "@/features/creator/components/creator-profile-view";
import { toDiscoveryCardData } from "@/features/feed/utils/map-discovery";
import { buildPageMetadata } from "@/lib/seo";
import { getAuthUser } from "@/lib/auth";
import { trackServerEvent } from "@/features/analytics/server";

type PageProps = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { username } = await params;
  const creator = await getCreatorByUsername(username);
  if (!creator) return { title: "Creator" };
  return buildPageMetadata({
    title: creator.displayName ?? creator.username ?? "Creator",
    description:
      creator.creatorBio ??
      creator.bio ??
      "Local discoveries and guides on Atlas",
    path: `/creator/${creator.username}`,
    image: creator.avatarUrl,
    type: "profile",
  });
}

export default async function CreatorPublicPage({ params }: PageProps) {
  const { username } = await params;
  const creator = await getCreatorByUsername(username);
  if (!creator) notFound();

  const [discoveries, collections, auth] = await Promise.all([
    listCreatorDiscoveries(creator.id),
    listCreatorPublicCollections(creator.id),
    getAuthUser(),
  ]);

  void trackServerEvent({
    event: "creator_profile_viewed",
    distinctId: auth?.id,
    properties: { source: "creator_page" },
  });

  return (
    <CreatorProfileView
      creator={creator}
      discoveries={discoveries.map((item) => toDiscoveryCardData(item))}
      collections={collections.map((collection) => ({
        id: collection.id,
        name: collection.name,
        slug: collection.slug,
        description: collection.description,
        _count: { items: collection._count.items },
      }))}
      isOwner={auth?.id === creator.id}
    />
  );
}
