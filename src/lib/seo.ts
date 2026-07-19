import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

type BuildMetadataInput = {
  title: string;
  description?: string | null;
  path?: string;
  image?: string | null;
  type?: "website" | "article" | "profile";
  noIndex?: boolean;
};

export function buildPageMetadata(input: BuildMetadataInput): Metadata {
  const title = input.title;
  const description =
    input.description?.slice(0, 160) || siteConfig.description;
  const url = input.path
    ? new URL(input.path, siteConfig.url).toString()
    : siteConfig.url;
  const image = input.image || undefined;

  return {
    title,
    description,
    alternates: input.path ? { canonical: url } : undefined,
    openGraph: {
      title: `${title} · ${siteConfig.name}`,
      description,
      url,
      siteName: siteConfig.name,
      type: input.type === "article" ? "article" : "website",
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: `${title} · ${siteConfig.name}`,
      description,
      images: image ? [image] : undefined,
    },
    robots: input.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export function localBusinessJsonLd(input: {
  name: string;
  description?: string | null;
  url: string;
  image?: string | null;
  city?: string | null;
  country?: string | null;
  telephone?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: input.name,
    description: input.description ?? undefined,
    url: input.url,
    image: input.image ?? undefined,
    telephone: input.telephone ?? undefined,
    address: input.city
      ? {
          "@type": "PostalAddress",
          addressLocality: input.city,
          addressCountry: input.country ?? undefined,
        }
      : undefined,
  };
}

export function eventJsonLd(input: {
  name: string;
  description?: string | null;
  startDate?: Date | string | null;
  endDate?: Date | string | null;
  url: string;
  image?: string | null;
  locationName?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: input.name,
    description: input.description ?? undefined,
    startDate: input.startDate
      ? new Date(input.startDate).toISOString()
      : undefined,
    endDate: input.endDate ? new Date(input.endDate).toISOString() : undefined,
    url: input.url,
    image: input.image ?? undefined,
    location: input.locationName
      ? {
          "@type": "Place",
          name: input.locationName,
        }
      : undefined,
  };
}
