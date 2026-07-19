"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAssistant } from "@/features/ai/hooks/use-assistant";
import { discoveryDetailHref } from "@/features/discovery/utils/href";

const SUGGESTIONS = [
  "I need somewhere fun this weekend.",
  "Cheap places to eat tonight",
  "Where can I repair my phone",
  "Things happening this weekend",
];

export function AssistantPanel() {
  const { ask, loading, error, result } = useAssistant();
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!message.trim()) return;
    await ask(message.trim());
  }

  return (
    <div className="atlas-optical-center mx-auto flex w-full max-w-md flex-col gap-4 pb-24">
      <header className="space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-creator" />
          <h1 className="font-display text-2xl font-semibold">Atlas Assistant</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Ask in plain language. AI enhances discovery — you stay in control.
        </p>
      </header>

      <form onSubmit={onSubmit} className="flex gap-2">
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Somewhere fun this weekend…"
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !message.trim()}>
          {loading ? "…" : "Ask"}
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className="rounded-full border border-border/70 px-3 py-1 text-xs text-muted-foreground hover:bg-muted"
            onClick={() => {
              setMessage(suggestion);
              void ask(suggestion);
            }}
          >
            {suggestion}
          </button>
        ))}
      </div>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : null}

      {result ? (
        <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
          <p className="text-sm leading-relaxed">{result.reply}</p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{result.understanding.intent}</Badge>
            <Badge variant="outline">{result.understanding.timeHint}</Badge>
            <Badge variant="outline">{result.provider}</Badge>
          </div>
          <ul className="space-y-2">
            {result.discoveries.map((item) => (
              <li key={item.id}>
                <Link
                  href={discoveryDetailHref({ id: item.id, type: item.type })}
                  className="flex items-center justify-between rounded-xl border border-border/60 px-3 py-2 text-sm hover:bg-muted/50"
                  onClick={() => {
                    void fetch("/api/v1/ai/events", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        event: "ai_recommendation_clicked",
                        discoveryId: item.id,
                      }),
                    }).catch(() => undefined);
                  }}
                >
                  <span className="font-medium">{item.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {(item.score * 100).toFixed(0)}%
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
