import type {
  Business,
  Category,
  Discovery,
  Location,
  Quote,
  QuoteAnswer,
  QuoteAttachment,
  QuoteQuestion,
  QuoteRequest,
  User,
  Profile,
} from "@/generated/prisma/client";

export type QuoteRequestWithRelations = QuoteRequest & {
  answers: QuoteAnswer[];
  attachments: QuoteAttachment[];
  quotes: Quote[];
  business: Pick<
    Business,
    "id" | "name" | "slug" | "logoUrl" | "whatsapp" | "verified"
  > | null;
  discovery: Pick<
    Discovery,
    "id" | "title" | "type" | "quoteEnabled" | "pricingType"
  > & {
    media?: Array<{ url: string; thumbnailUrl: string | null; type: string }>;
  };
  serviceCategory: Pick<Category, "id" | "name" | "slug"> | null;
  location: Pick<Location, "id" | "city" | "country"> | null;
  customer: Pick<User, "id" | "username" | "avatarUrl"> & {
    profile: Pick<Profile, "displayName"> | null;
  };
  provider: Pick<User, "id" | "username" | "avatarUrl"> & {
    profile: Pick<Profile, "displayName"> | null;
  };
};

export type QuoteQuestionRow = QuoteQuestion;

export type { ServiceQuestionDef } from "../utils/service-questions";
export {
  resolveServiceQuestions,
  budgetFromOption,
} from "../utils/service-questions";
