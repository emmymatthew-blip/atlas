import { describe, expect, it } from "vitest";
import { understandQuery } from "@/features/ai/utils/query-understanding";
import { cosineSimilarity, localEmbed } from "@/features/ai/utils/vector";
import { scoreDiscoveryQuality } from "@/features/ai/services/quality-service";
import { generateDiscoveryTags } from "@/features/ai/services/tagging-service";

describe("AI query understanding", () => {
  it("understands cheap food tonight", () => {
    const result = understandQuery("cheap places to eat tonight");
    expect(result.intent).toBe("food");
    expect(result.budgetHint).toBe("cheap");
    expect(result.timeHint).toBe("tonight");
  });

  it("understands phone repair", () => {
    const result = understandQuery("where can I repair my phone");
    expect(result.intent).toBe("repair");
    expect(result.categories).toContain("services");
  });

  it("understands weekend entertainment", () => {
    const result = understandQuery("things happening this weekend");
    expect(result.timeHint).toBe("weekend");
  });
});

describe("embeddings + quality", () => {
  it("produces stable local embeddings and similarity", () => {
    const a = localEmbed("weekend barbecue discount food");
    const b = localEmbed("weekend barbecue food deal");
    const c = localEmbed("laptop motherboard repair");
    expect(a).toHaveLength(384);
    expect(cosineSimilarity(a, b)).toBeGreaterThan(cosineSimilarity(a, c));
  });

  it("scores complete discoveries higher", () => {
    const thin = scoreDiscoveryQuality({
      title: "Hi",
      description: null,
      mediaCount: 0,
      hasCategory: false,
      hasLocation: false,
      hasWhatsApp: false,
      verifiedBusiness: false,
    });
    const rich = scoreDiscoveryQuality({
      title: "Weekend barbecue discount",
      description: "Family grill night with sides and drinks near Wuse 2.",
      mediaCount: 2,
      hasCategory: true,
      hasLocation: true,
      hasWhatsApp: true,
      verifiedBusiness: true,
      engagementCount: 12,
    });
    expect(rich).toBeGreaterThan(thin);
  });
});

describe("AI tagging", () => {
  it("tags weekend barbecue discount", async () => {
    const tags = await generateDiscoveryTags({
      title: "Weekend barbecue discount",
      description: "Grill special this Saturday",
      categoryName: "Food",
      type: "DEAL",
    });
    expect(tags.tags.join(" ")).toMatch(/food|discount|weekend|restaurant/i);
    expect(tags.relatedCategories.length).toBeGreaterThan(0);
  });
});
