import { tokenize } from "@/features/ai/utils/vector";
import type { DiscoveryEnrichmentResult } from "@/features/ai/types/ai";
import { completeText } from "@/features/ai/services/provider";

const TAG_LEXICON: Array<{ tag: string; category: string; terms: string[] }> = [
  {
    tag: "food",
    category: "food",
    terms: ["food", "eat", "restaurant", "jollof", "barbecue", "bbq", "cafe", "meal"],
  },
  {
    tag: "restaurant",
    category: "food",
    terms: ["restaurant", "diner", "kitchen", "grill"],
  },
  {
    tag: "discount",
    category: "shopping",
    terms: ["discount", "deal", "promo", "sale", "cheap", "offer"],
  },
  {
    tag: "weekend activity",
    category: "events",
    terms: ["weekend", "saturday", "sunday", "outing", "hangout"],
  },
  {
    tag: "event",
    category: "events",
    terms: ["event", "concert", "show", "festival", "party"],
  },
  {
    tag: "technology",
    category: "technology",
    terms: ["phone", "laptop", "tech", "gadget", "repair", "software"],
  },
  {
    tag: "service",
    category: "services",
    terms: ["service", "repair", "fix", "hire", "professional"],
  },
  {
    tag: "fashion",
    category: "fashion",
    terms: ["fashion", "clothes", "wear", "style", "outfit"],
  },
  {
    tag: "outdoor",
    category: "events",
    terms: ["outdoor", "park", "picnic", "garden", "open air"],
  },
];

function heuristicTags(title: string, description: string | null | undefined) {
  const text = `${title} ${description ?? ""}`.toLowerCase();
  const tags = new Set<string>();
  const related = new Set<string>();

  for (const rule of TAG_LEXICON) {
    if (rule.terms.some((term) => text.includes(term))) {
      tags.add(rule.tag);
      related.add(rule.category);
    }
  }

  // Example: "Weekend barbecue discount"
  if (text.includes("barbecue") || text.includes("bbq")) {
    tags.add("food");
    tags.add("restaurant");
    related.add("food");
  }
  if (text.includes("discount") || text.includes("deal")) {
    tags.add("discount");
  }
  if (text.includes("weekend")) {
    tags.add("weekend activity");
    related.add("events");
  }

  return {
    tags: [...tags].slice(0, 10),
    relatedCategories: [...related].slice(0, 6),
  };
}

/**
 * Generate tags/keywords/related categories for a discovery.
 * Optional OpenAI polish; always has local heuristic fallback.
 */
export async function generateDiscoveryTags(input: {
  title: string;
  description?: string | null;
  categoryName?: string | null;
  type?: string | null;
}): Promise<Pick<DiscoveryEnrichmentResult, "tags" | "keywords" | "relatedCategories" | "model">> {
  const local = heuristicTags(input.title, input.description);
  let relatedCategories = local.relatedCategories;
  const keywords = Array.from(
    new Set([
      ...tokenize(`${input.title} ${input.description ?? ""}`).slice(0, 12),
      ...(input.categoryName ? [input.categoryName.toLowerCase()] : []),
      ...(input.type ? [input.type.toLowerCase()] : []),
    ]),
  );

  if (input.categoryName) {
    relatedCategories = Array.from(
      new Set([
        input.categoryName.toLowerCase(),
        ...relatedCategories,
      ]),
    );
  }

  const ai = await completeText(
    `Extract discovery tags as CSV (max 8) for:\nTitle: ${input.title}\nDescription: ${input.description ?? ""}\nCategory: ${input.categoryName ?? ""}`,
  );

  if (ai) {
    const aiTags = ai
      .split(/[,\n]/)
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 1 && t.length < 40)
      .slice(0, 8);
    return {
      tags: Array.from(new Set([...aiTags, ...local.tags])).slice(0, 12),
      keywords,
      relatedCategories,
      model: "openai+local",
    };
  }

  return {
    tags: local.tags.length ? local.tags : keywords.slice(0, 5),
    keywords,
    relatedCategories,
    model: "local-lexicon-v1",
  };
}
