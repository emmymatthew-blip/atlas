export function slugifyCollection(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

export function formatCreatorType(type: string | null | undefined) {
  if (!type) return "Creator";
  return type
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ");
}

export function isCommunityDiscoveryType(type: string) {
  return ["GUIDE", "RECOMMENDATION", "LIST", "LOCAL_TIP", "POST"].includes(type);
}

/** Local Expert threshold foundation — measurable, not vanity. */
export const LOCAL_EXPERT_THRESHOLDS = {
  minReputation: 25,
  minPublished: 5,
  minSaves: 10,
  minFollowers: 3,
} as const;
