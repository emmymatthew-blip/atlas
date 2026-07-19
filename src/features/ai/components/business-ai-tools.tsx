"use client";

import { useState } from "react";
import { toast } from "sonner";
import { WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BusinessAiAction } from "@/features/ai/types/ai";

type BusinessAiToolsProps = {
  businessId: string;
  name: string;
  description?: string | null;
  category?: string | null;
  onApplyDescription?: (value: string) => void;
};

const ACTIONS: Array<{ id: BusinessAiAction; label: string }> = [
  { id: "improve_description", label: "Improve description" },
  { id: "suggest_categories", label: "Suggest categories" },
  { id: "generate_captions", label: "Generate captions" },
  { id: "suggest_promotions", label: "Suggest promotions" },
];

export function BusinessAiTools({
  businessId,
  name,
  description,
  category,
  onApplyDescription,
}: BusinessAiToolsProps) {
  const [loading, setLoading] = useState<BusinessAiAction | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  async function run(action: BusinessAiAction) {
    setLoading(action);
    try {
      const response = await fetch("/api/v1/ai/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          businessId,
          name,
          description,
          category,
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "AI tools unavailable");
      }
      setSuggestions(payload.data.suggestions ?? []);
      toast.success("Suggestions ready");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "AI failed");
      setSuggestions([]);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
      <div className="flex items-center gap-2">
        <WandSparkles className="size-4" />
        <h3 className="text-sm font-semibold">Business AI tools</h3>
      </div>
      <p className="text-xs text-muted-foreground">
        Suggestions only — you stay in control of what publishes.
      </p>
      <div className="flex flex-wrap gap-2">
        {ACTIONS.map((action) => (
          <Button
            key={action.id}
            type="button"
            size="sm"
            variant="outline"
            disabled={loading != null}
            onClick={() => void run(action.id)}
          >
            {loading === action.id ? "…" : action.label}
          </Button>
        ))}
      </div>
      {suggestions.length > 0 ? (
        <ul className="space-y-2">
          {suggestions.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-border/60 px-3 py-2 text-sm"
            >
              <p>{item}</p>
              {onApplyDescription ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="mt-1 h-7 px-2 text-xs"
                  onClick={() => onApplyDescription(item)}
                >
                  Apply to description
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
