import { notFound } from "next/navigation";
import Link from "next/link";
import { getPublicCollectionBySlug } from "@/features/creator/server";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import { toDiscoveryCardData } from "@/features/feed/utils/map-discovery";
import { buildPageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const collection = await getPublicCollectionBySlug(slug);
  if (!collection) return { title: "Collection" };
  return buildPageMetadata({
    title: collection.name,
    description: collection.description,
    path: `/c/${collection.slug}`,
  });
}

export default async function PublicCollectionPage({ params }: PageProps) {
  const { slug } = await params;
  const collection = await getPublicCollectionBySlug(slug);
  if (!collection) notFound();

  const username = collection.user.username;

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-lg space-y-4 pb-24">
      <header className="space-y-2">
        <h1 className="font-display text-2xl font-semibold">{collection.name}</h1>
        {collection.description ? (
          <p className="text-sm text-muted-foreground">{collection.description}</p>
        ) : null}
        {username ? (
          <Link
            href={`/creator/${username}`}
            className="text-sm text-primary hover:underline"
          >
            By @{username}
            {collection.user.profile?.localExpert ? " · Local Expert" : ""}
          </Link>
        ) : null}
      </header>

      {collection.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">This collection is empty.</p>
      ) : (
        <div className="space-y-4">
          {collection.items.map((item) => (
            <DiscoveryCardFrame
              key={item.id}
              size="list"
              discovery={toDiscoveryCardData(item.discovery)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
