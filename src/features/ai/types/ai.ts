export type EmbeddingVector = number[];

export type PreferenceProfile = {
  labels: string[];
  categories: string[];
  intents: string[];
  summary: string;
};

export type QueryUnderstanding = {
  raw: string;
  intent: string;
  timeHint: "now" | "tonight" | "weekend" | "anytime";
  budgetHint: "cheap" | "mid" | "premium" | "any";
  categories: string[];
  keywords: string[];
  expandedTerms: string[];
};

export type DiscoveryEnrichmentResult = {
  tags: string[];
  keywords: string[];
  relatedCategories: string[];
  qualityScore: number;
  spamScore: number;
  unsafeScore: number;
  moderationFlags: string[];
  duplicateOfId?: string | null;
  model: string;
};

export type AssistantRequest = {
  message: string;
  userId?: string | null;
  locationId?: string | null;
  limit?: number;
};

export type AssistantResponse = {
  reply: string;
  understanding: QueryUnderstanding;
  discoveries: Array<{
    id: string;
    title: string;
    type: string;
    score: number;
  }>;
  provider: "local" | "openai";
};

export type BusinessAiAction =
  | "improve_description"
  | "suggest_categories"
  | "generate_captions"
  | "suggest_promotions";

export type BusinessAiResult = {
  action: BusinessAiAction;
  suggestions: string[];
  provider: "local" | "openai";
};

export type AiProviderMode = "local" | "openai";
