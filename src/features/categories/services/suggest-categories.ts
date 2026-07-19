import {
  buildCategoryTree,
  flattenCategoryTree,
  getCategoryPath,
} from "@/features/categories/services/category-service";
import type { CategorySuggestion } from "@/features/categories/types";

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s&+-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

/**
 * Suggest categories from title/description using DB taxonomy
 * (names, slugs, keywords) — no hard-coded category lists.
 */
export async function suggestCategories(input: {
  title?: string | null;
  description?: string | null;
  discoveryType?: string | null;
  limit?: number;
}): Promise<CategorySuggestion[]> {
  const haystack = [input.title ?? "", input.description ?? ""]
    .join(" ")
    .trim();
  if (!haystack) return [];

  const tokens = tokenize(haystack);
  if (tokens.length === 0) return [];

  const tree = await buildCategoryTree({
    discoveryType: input.discoveryType,
    activeOnly: true,
  });
  const flat = flattenCategoryTree(tree);
  const scored: CategorySuggestion[] = [];

  for (const category of flat) {
    let score = 0;
    const reasons: string[] = [];
    const name = category.name.toLowerCase();
    const slug = category.slug.toLowerCase().replace(/-/g, " ");
    const keywords = category.keywords.map((k) => k.toLowerCase());
    const blob = `${name} ${slug} ${keywords.join(" ")} ${category.description ?? ""}`.toLowerCase();

    for (const token of tokens) {
      if (name === token) {
        score += 8;
        reasons.push(`exact name “${category.name}”`);
      } else if (name.includes(token) || token.includes(name)) {
        score += 5;
        reasons.push(`name match`);
      } else if (slug.includes(token)) {
        score += 4;
        reasons.push(`slug match`);
      } else if (keywords.some((k) => k === token || k.includes(token))) {
        score += 4;
        reasons.push(`keyword “${token}”`);
      } else if (blob.includes(token)) {
        score += 1;
      }
    }

    // Prefer deeper (more specific) matches slightly
    if (score > 0) score += Math.min(3, category.depth);

    if (score >= 4) {
      scored.push({
        ...category,
        score,
        reason: reasons[0] ?? "Related to your listing copy",
        pathLabels: category.path,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  const limit = input.limit ?? 6;
  const top = scored.slice(0, limit);

  // Enrich path labels from DB if path empty (shouldn't be)
  await Promise.all(
    top.map(async (item) => {
      if (item.pathLabels.length === 0) {
        const path = await getCategoryPath(item.id);
        item.pathLabels = path.map((p) => p.name);
      }
    }),
  );

  return top;
}
