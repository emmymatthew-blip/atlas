import { completeText, getAiProviderMode } from "@/features/ai/services/provider";
import type {
  BusinessAiAction,
  BusinessAiResult,
} from "@/features/ai/types/ai";
import { trackServerEvent } from "@/features/analytics/server";

/**
 * Business AI tools foundation — improve copy without replacing owner judgment.
 */
export async function runBusinessAiTool(input: {
  action: BusinessAiAction;
  name: string;
  description?: string | null;
  category?: string | null;
  userId?: string | null;
  businessId?: string | null;
}): Promise<BusinessAiResult> {
  const local = localSuggestions(input);
  const prompt = businessPrompt(input);
  const ai = await completeText(prompt);

  let suggestions = local;
  if (ai) {
    suggestions = ai
      .split(/\n+/)
      .map((line) => line.replace(/^[-*\d.)\s]+/, "").trim())
      .filter((line) => line.length > 8)
      .slice(0, 5);
    if (suggestions.length === 0) suggestions = local;
  }

  void trackServerEvent({
    event: "ai_business_tool_used",
    distinctId: input.userId ?? undefined,
    properties: {
      business_id: input.businessId ?? undefined,
      source: input.action,
    },
  });

  return {
    action: input.action,
    suggestions,
    provider: ai ? "openai" : getAiProviderMode(),
  };
}

function businessPrompt(input: {
  action: BusinessAiAction;
  name: string;
  description?: string | null;
  category?: string | null;
}) {
  const base = `Business: ${input.name}\nCategory: ${input.category ?? "general"}\nDescription: ${input.description ?? ""}`;
  switch (input.action) {
    case "improve_description":
      return `${base}\nRewrite the description in 2 clear discovery-focused sentences.`;
    case "suggest_categories":
      return `${base}\nSuggest up to 5 Atlas categories as a list.`;
    case "generate_captions":
      return `${base}\nGenerate 4 short social captions for a discovery post.`;
    case "suggest_promotions":
      return `${base}\nSuggest 4 simple promotions suitable for WhatsApp discovery.`;
  }
}

function localSuggestions(input: {
  action: BusinessAiAction;
  name: string;
  description?: string | null;
  category?: string | null;
}): string[] {
  const name = input.name;
  const category = input.category ?? "local";
  switch (input.action) {
    case "improve_description":
      return [
        `${name} helps people discover quality ${category} options nearby — clear contact, trusted service, and local value.`,
        `Discover ${name} for ${category} in your area. Browse what they offer and reach out on WhatsApp when you're ready.`,
      ];
    case "suggest_categories":
      return ["Food", "Services", "Shopping", "Events", "Technology"].slice(
        0,
        5,
      );
    case "generate_captions":
      return [
        `New from ${name} — worth a look nearby.`,
        `Looking for ${category}? Start with ${name}.`,
        `Weekend plans? Check what ${name} has open.`,
        `Local find: ${name} is live on Atlas.`,
      ];
    case "suggest_promotions":
      return [
        "Weekend discount for Atlas visitors who message on WhatsApp",
        "Bundle deal for first-time customers this week",
        "Limited evening offer — while stocks / slots last",
        "Refer a friend and unlock a small loyalty perk",
      ];
  }
}
