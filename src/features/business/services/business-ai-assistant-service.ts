import { completeText, getAiProviderMode } from "@/features/ai/services/provider";
import { getBusinessGrowthInsights } from "@/features/business/services/growth-insights-service";
import { trackServerEvent } from "@/features/analytics/server";

export type BusinessGrowthAiAction =
  | "improve_description"
  | "suggest_content_ideas"
  | "suggest_promotions"
  | "recommend_posting_times";

/**
 * Business AI Assistant foundation — insights-aware suggestions.
 */
export async function runBusinessGrowthAssistant(input: {
  ownerId: string;
  businessId: string;
  action: BusinessGrowthAiAction;
  name: string;
  description?: string | null;
  category?: string | null;
}) {
  const insights = await getBusinessGrowthInsights(
    input.ownerId,
    input.businessId,
    30,
  ).catch(() => null);

  const local = localSuggestions(input, insights);
  const prompt = buildPrompt(input, insights);
  const ai = await completeText(prompt);

  let suggestions = local;
  if (ai) {
    const parsed = ai
      .split(/\n+/)
      .map((line) => line.replace(/^[-*\d.)\s]+/, "").trim())
      .filter((line) => line.length > 8)
      .slice(0, 6);
    if (parsed.length) suggestions = parsed;
  }

  void trackServerEvent({
    event: "ai_business_tool_used",
    distinctId: input.ownerId,
    properties: {
      business_id: input.businessId,
      source: input.action,
    },
  });

  return {
    action: input.action,
    suggestions,
    provider: ai ? ("openai" as const) : getAiProviderMode(),
    insightSummary: insights?.audience.summary ?? null,
  };
}

function buildPrompt(
  input: {
    action: BusinessGrowthAiAction;
    name: string;
    description?: string | null;
    category?: string | null;
  },
  insights: Awaited<ReturnType<typeof getBusinessGrowthInsights>> | null,
) {
  const peak = insights?.audience.peakHours[0];
  const peakText =
    peak != null ? `Peak hour: ${peak.hour}:00 with ${peak.count} actions.` : "";
  const base = `Business: ${input.name}\nCategory: ${input.category ?? "general"}\nDescription: ${input.description ?? ""}\nAudience: ${insights?.audience.summary ?? "unknown"}\n${peakText}`;

  switch (input.action) {
    case "improve_description":
      return `${base}\nRewrite description in 2 discovery-focused sentences.`;
    case "suggest_content_ideas":
      return `${base}\nSuggest 5 discovery post ideas that help customers find this business.`;
    case "suggest_promotions":
      return `${base}\nSuggest 4 promotions suitable for WhatsApp discovery (no spam).`;
    case "recommend_posting_times":
      return `${base}\nRecommend 4 posting time windows with brief reasons.`;
  }
}

function localSuggestions(
  input: {
    action: BusinessGrowthAiAction;
    name: string;
    category?: string | null;
  },
  insights: Awaited<ReturnType<typeof getBusinessGrowthInsights>> | null,
): string[] {
  const peak = insights?.audience.peakHours[0]?.hour;
  const category = input.category ?? "local";
  switch (input.action) {
    case "improve_description":
      return [
        `${input.name} helps people discover quality ${category} nearby — clear contact and local value.`,
        `Find ${input.name} on Atlas for ${category} in your area, then message on WhatsApp when ready.`,
      ];
    case "suggest_content_ideas":
      return [
        `Today's special / lunch deal at ${input.name}`,
        `Behind-the-scenes tip from the team`,
        `Customer favorite ${category} pick this week`,
        `Weekend hours + how to reach us on WhatsApp`,
        `Local tip: best time to visit ${input.name}`,
      ];
    case "suggest_promotions":
      return [
        "Lunch window discount for Atlas visitors (11am–1pm)",
        "First-time WhatsApp contact perk this week",
        "Bundle offer on your top-performing discovery",
        "Weekend early-bird slots while availability lasts",
      ];
    case "recommend_posting_times": {
      if (peak != null) {
        const start = peak;
        const end = (peak + 2) % 24;
        return [
          `Your restaurant gets more views when posting around ${formatHour(start)}–${formatHour(end)}.`,
          `Schedule lunch-oriented discoveries near ${formatHour(11)}–${formatHour(13)}.`,
          `Try an evening post near ${formatHour(17)}–${formatHour(19)} for after-work discovery.`,
          "Keep 3–4 quality posts per week rather than daily low-value spam.",
        ];
      }
      return [
        "Post lunch deals between 11am–1pm for daytime discovery.",
        "Evening posts (5–7pm) often catch after-work browsers.",
        "Weekend morning guides perform well for plans.",
        "Avoid late-night spam — quality beats volume.",
      ];
    }
  }
}

function formatHour(hour: number) {
  const suffix = hour >= 12 ? "pm" : "am";
  const h = hour % 12 || 12;
  return `${h}${suffix}`;
}
