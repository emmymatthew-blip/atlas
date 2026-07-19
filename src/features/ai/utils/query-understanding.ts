import type { QueryUnderstanding } from "@/features/ai/types/ai";
import { tokenize } from "@/features/ai/utils/vector";

const INTENT_RULES: Array<{
  intent: string;
  categories: string[];
  terms: string[];
}> = [
  {
    intent: "food",
    categories: ["food", "shopping"],
    terms: [
      "eat",
      "food",
      "restaurant",
      "jollof",
      "barbecue",
      "bbq",
      "dinner",
      "lunch",
      "breakfast",
      "cafe",
      "meal",
    ],
  },
  {
    intent: "repair",
    categories: ["services", "technology"],
    terms: ["repair", "fix", "phone", "laptop", "service", "mechanic"],
  },
  {
    intent: "entertainment",
    categories: ["events", "food"],
    terms: ["fun", "hangout", "nightlife", "party", "cinema", "entertainment"],
  },
  {
    intent: "shopping",
    categories: ["shopping", "fashion"],
    terms: ["buy", "shop", "deal", "discount", "fashion", "clothes", "cheap"],
  },
  {
    intent: "events",
    categories: ["events"],
    terms: ["event", "happening", "weekend", "tonight", "concert", "show"],
  },
  {
    intent: "services",
    categories: ["services"],
    terms: ["service", "hire", "book", "appointment", "professional"],
  },
  {
    intent: "jobs",
    categories: ["jobs", "services"],
    terms: [
      "job",
      "jobs",
      "hiring",
      "vacancy",
      "career",
      "internship",
      "developer",
      "employment",
    ],
  },
  {
    intent: "property",
    categories: ["property", "housing"],
    terms: [
      "apartment",
      "house",
      "rent",
      "bedroom",
      "office",
      "shortlet",
      "short-let",
      "property",
      "flat",
      "land",
    ],
  },
];

/**
 * Lightweight NLU for natural discovery queries.
 * Example: "cheap places to eat tonight" → food + cheap + tonight
 */
export function understandQuery(raw: string): QueryUnderstanding {
  const query = raw.trim();
  const tokens = tokenize(query);
  const joined = tokens.join(" ");

  let intent = "general";
  let categories: string[] = [];
  const matchedTerms: string[] = [];

  for (const rule of INTENT_RULES) {
    const hits = rule.terms.filter((term) => joined.includes(term));
    if (hits.length > 0) {
      intent = rule.intent;
      categories = rule.categories;
      matchedTerms.push(...hits);
      break;
    }
  }

  let timeHint: QueryUnderstanding["timeHint"] = "anytime";
  if (/\btonight\b|\bevening\b|\bnow\b/.test(joined)) timeHint = "tonight";
  if (/\bweekend\b|\bsaturday\b|\bsunday\b/.test(joined)) timeHint = "weekend";

  let budgetHint: QueryUnderstanding["budgetHint"] = "any";
  if (/\bcheap\b|\baffordable\b|\bbudget\b|\bdeal\b/.test(joined)) {
    budgetHint = "cheap";
  } else if (/\bpremium\b|\bluxury\b/.test(joined)) {
    budgetHint = "premium";
  }

  const expandedTerms = Array.from(
    new Set([
      ...tokens,
      ...matchedTerms,
      ...categories,
      ...(timeHint === "weekend" ? ["event", "weekend"] : []),
      ...(budgetHint === "cheap" ? ["deal", "discount", "affordable"] : []),
      ...(intent === "food" ? ["restaurant", "food"] : []),
      ...(intent === "repair" ? ["repair", "service", "technology"] : []),
      ...(intent === "jobs" ? ["job", "hiring", "vacancy"] : []),
      ...(intent === "property"
        ? ["apartment", "house", "rent", "property"]
        : []),
    ]),
  );

  return {
    raw: query,
    intent,
    timeHint,
    budgetHint,
    categories,
    keywords: matchedTerms.length ? matchedTerms : tokens.slice(0, 8),
    expandedTerms,
  };
}
