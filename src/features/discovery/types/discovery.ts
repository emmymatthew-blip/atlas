import type {
  Business,
  Category,
  Discovery,
  Location,
  Media,
  Place,
  Profile,
  User,
} from "@/generated/prisma/client";
import type { CreateDiscoveryInput } from "@/features/discovery/schemas";
import type { UploadedMedia } from "@/features/media/schemas";

export type DiscoveryWithRelations = Discovery & {
  media: Media[];
  category: Category | null;
  location: Location | null;
  place: Place | null;
  business: Business | null;
  creator?: (User & { profile: Profile | null }) | null;
};

export type DiscoveryCardData = {
  id: string;
  type: string;
  title: string;
  description: string | null;
  whatsapp: string | null;
  price: string | number | null;
  currency: string | null;
  pricingType?: string | null;
  quoteEnabled?: boolean | null;
  startingPrice?: string | number | null;
  media: Array<{
    id?: string;
    url: string;
    thumbnailUrl?: string | null;
    type: "IMAGE" | "VIDEO";
  }>;
  category?: { name: string; slug: string } | null;
  location?: { city: string; country: string } | null;
  place?: { name: string } | null;
  business?: {
    id?: string | null;
    name: string;
    slug?: string | null;
    whatsapp?: string | null;
    verified?: boolean;
    logoUrl?: string | null;
  } | null;
  creator?: {
    displayName?: string | null;
    username?: string | null;
    avatarUrl?: string | null;
  } | null;
};

export type CreateDiscoveryPayload = CreateDiscoveryInput & {
  media: UploadedMedia[];
};
