import { notFound } from "next/navigation";
import { EventDetail } from "@/features/events";
import { getEvent } from "@/features/events/services";
import { getAuthUser } from "@/lib/auth";
import { buildPageMetadata, eventJsonLd } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { serializeForClient } from "@/lib/serialize";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const result = await getEvent(id);
  if (!result.success) return { title: "Event" };
  const primary = result.data.media[0];
  return buildPageMetadata({
    title: result.data.title,
    description: result.data.description,
    path: `/event/${result.data.id}`,
    image: primary?.thumbnailUrl ?? primary?.url,
    type: "article",
  });
}

export default async function EventPage({ params }: PageProps) {
  const { id } = await params;
  const auth = await getAuthUser();
  const result = await getEvent(id, { viewerId: auth?.id });
  if (!result.success) notFound();

  const event = serializeForClient(result.data);
  const primary = event.media[0];
  const jsonLd = eventJsonLd({
    name: event.title,
    description: event.description,
    startDate: event.startsAt,
    endDate: event.endsAt,
    url: `${siteConfig.url}/event/${event.id}`,
    image: primary?.thumbnailUrl ?? primary?.url,
    locationName: event.venue,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EventDetail event={event} />
    </>
  );
}
