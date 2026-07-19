import { describe, expect, it } from "vitest";
import {
  activateCreatorSchema,
  communityDiscoveryTypeSchema,
  shareableCollectionSchema,
} from "@/features/creator/schemas/creator";
import {
  isCommunityDiscoveryType,
  LOCAL_EXPERT_THRESHOLDS,
  slugifyCollection,
} from "@/features/creator/utils/creator";

describe("creator activation", () => {
  it("validates become-creator payload", () => {
    const parsed = activateCreatorSchema.parse({
      creatorType: "COMMUNITY_EXPLORER",
      username: "abuja_explorer",
      creatorBio: "Sharing affordable food finds",
      creatorCategories: ["food", "events"],
      creatorLocations: ["Abuja"],
    });
    expect(parsed.creatorType).toBe("COMMUNITY_EXPLORER");
  });
});

describe("community discoveries", () => {
  it("accepts guide / recommendation / list / tip", () => {
    for (const type of [
      "GUIDE",
      "RECOMMENDATION",
      "LIST",
      "LOCAL_TIP",
      "POST",
    ]) {
      expect(communityDiscoveryTypeSchema.parse(type)).toBe(type);
      expect(isCommunityDiscoveryType(type)).toBe(true);
    }
  });
});

describe("shareable collections", () => {
  it("creates public guide metadata", () => {
    const collection = shareableCollectionSchema.parse({
      name: "My Abuja Food Guide",
      description: "Best places for students",
      visibility: "PUBLIC",
    });
    expect(slugifyCollection(collection.name)).toContain("abuja");
  });
});

describe("local expert thresholds", () => {
  it("keeps quality bar above vanity-only follows", () => {
    expect(LOCAL_EXPERT_THRESHOLDS.minPublished).toBeGreaterThanOrEqual(5);
    expect(LOCAL_EXPERT_THRESHOLDS.minSaves).toBeGreaterThanOrEqual(10);
  });
});
