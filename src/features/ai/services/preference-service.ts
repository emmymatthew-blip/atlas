import { prisma } from "@/lib/prisma";
import { getUserLearningSignals } from "@/features/interactions/services";
import { upsertUserEmbedding } from "@/features/ai/services/embedding-service";
import type { PreferenceProfile } from "@/features/ai/types/ai";

const CATEGORY_LABELS: Record<string, string> = {
  food: "Affordable restaurants",
  events: "Outdoor activities",
  technology: "Technology",
  services: "Local services",
  shopping: "Shopping deals",
  fashion: "Fashion",
};

/**
 * Build a human-readable preference profile from views/saves/searches/contacts.
 */
export async function buildPreferenceProfile(
  userId: string,
): Promise<PreferenceProfile> {
  const [learning, searches, categories] = await Promise.all([
    getUserLearningSignals(userId),
    prisma.searchHistory.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.category.findMany({ take: 40 }),
  ]);

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const favoriteCategoryNames = learning.favoriteCategories
    .map((row) => categoryById.get(row.id)?.slug ?? categoryById.get(row.id)?.name)
    .filter((name): name is string => Boolean(name))
    .map((name) => name.toLowerCase());

  const labels = favoriteCategoryNames.map(
    (slug) => CATEGORY_LABELS[slug] ?? slug,
  );

  const searchIntents = searches
    .map((s) => s.query.toLowerCase())
    .slice(0, 8);

  const intents = Array.from(
    new Set([
      ...favoriteCategoryNames,
      ...searchIntents.flatMap((q) => q.split(/\s+/).slice(0, 2)),
    ]),
  ).slice(0, 10);

  const summary =
    labels.length > 0
      ? `User likes: ${labels.slice(0, 3).join(", ")}`
      : "Still learning preferences from discovery activity.";

  return {
    labels: labels.length ? labels : ["Exploring locally"],
    categories: favoriteCategoryNames,
    intents,
    summary,
  };
}

export async function refreshUserPreferenceEmbedding(userId: string) {
  const profile = await buildPreferenceProfile(userId);
  const preferenceText = [
    profile.summary,
    ...profile.labels,
    ...profile.categories,
    ...profile.intents,
  ].join(" ");

  await upsertUserEmbedding({
    userId,
    preferenceText,
    preferences: profile,
  });

  return profile;
}
