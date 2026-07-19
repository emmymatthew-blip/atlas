import { notFound } from "next/navigation";
import { BusinessProfile } from "@/features/business";
import {
  getBusinessByIdOrSlug,
  listSimilarBusinesses,
} from "@/features/business/services";
import { buildPageMetadata, localBusinessJsonLd } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { serializeForClient } from "@/lib/serialize";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const result = await getBusinessByIdOrSlug(slug);
  if (!result.success) {
    return { title: "Business" };
  }
  return buildPageMetadata({
    title: result.data.name,
    description: result.data.description,
    path: `/business/${result.data.slug}`,
    image: result.data.coverUrl ?? result.data.logoUrl,
    type: "profile",
  });
}

export default async function BusinessPublicPage({ params }: PageProps) {
  const { slug } = await params;
  const result = await getBusinessByIdOrSlug(slug);
  if (!result.success) {
    notFound();
  }

  const business = serializeForClient(result.data);
  const similarRaw = await listSimilarBusinesses({
    id: business.id,
    categoryId: business.categoryId,
    locationId: business.locationId,
    placeId: business.placeId,
  });
  const similar = serializeForClient(
    similarRaw.map((item) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      logoUrl: item.logoUrl,
      coverUrl: item.coverUrl,
      verified: item.verified || item.verificationStatus === "VERIFIED",
      category: item.category ? { name: item.category.name } : null,
      location: item.location
        ? { city: item.location.city, country: item.location.country }
        : null,
      place: item.place ? { name: item.place.name } : null,
    })),
  );

  const jsonLd = localBusinessJsonLd({
    name: business.name,
    description: business.description,
    url: `${siteConfig.url}/business/${business.slug}`,
    image: business.coverUrl ?? business.logoUrl,
    city: business.location?.city,
    country: business.location?.country,
    telephone: business.phone ?? business.whatsapp,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BusinessProfile business={business} similar={similar} />
    </>
  );
}
