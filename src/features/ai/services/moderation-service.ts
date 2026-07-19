import { prisma } from "@/lib/prisma";
import { clamp01, tokenize } from "@/features/ai/utils/vector";

const SPAM_TERMS = [
  "click here",
  "make money fast",
  "crypto giveaway",
  "free iphone",
  "whatsapp me now!!!",
  "guaranteed profit",
];

const UNSAFE_TERMS = [
  "illegal",
  "stolen",
  "counterfeit",
  "weapon",
  "drug",
];

/**
 * AI-assisted moderation hints. Humans remain final reviewers.
 */
export async function assessDiscoveryModeration(input: {
  discoveryId: string;
  title: string;
  description?: string | null;
}) {
  const text = `${input.title} ${input.description ?? ""}`.toLowerCase();
  const flags: string[] = [];

  let spamScore = 0;
  for (const term of SPAM_TERMS) {
    if (text.includes(term)) {
      spamScore += 0.35;
      flags.push(`spam:${term}`);
    }
  }
  if ((input.title.match(/!/g) ?? []).length >= 3) {
    spamScore += 0.2;
    flags.push("spam:excessive_punctuation");
  }
  if (tokenize(input.title).length <= 1 && !(input.description?.length)) {
    spamScore += 0.15;
    flags.push("spam:thin_content");
  }

  let unsafeScore = 0;
  for (const term of UNSAFE_TERMS) {
    if (text.includes(term)) {
      unsafeScore += 0.4;
      flags.push(`unsafe:${term}`);
    }
  }

  // Duplicate detection by near-identical title from another discovery.
  const duplicate = await prisma.discovery.findFirst({
    where: {
      deletedAt: null,
      id: { not: input.discoveryId },
      title: { equals: input.title, mode: "insensitive" },
    },
    select: { id: true },
  });

  if (duplicate) {
    flags.push("duplicate:title");
  }

  return {
    spamScore: clamp01(spamScore),
    unsafeScore: clamp01(unsafeScore),
    moderationFlags: flags,
    duplicateOfId: duplicate?.id ?? null,
  };
}
