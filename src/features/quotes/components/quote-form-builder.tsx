"use client";

import { Plus, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type QuoteFormFieldDraft = {
  id: string;
  key: string;
  label: string;
  inputType: "TEXT" | "TEXTAREA" | "SELECT" | "NUMBER";
  optionsText: string;
  placeholder: string;
  required: boolean;
};

const INPUT_TYPES: Array<{
  value: QuoteFormFieldDraft["inputType"];
  label: string;
}> = [
  { value: "TEXT", label: "Short text" },
  { value: "TEXTAREA", label: "Long text" },
  { value: "NUMBER", label: "Number" },
  { value: "SELECT", label: "Dropdown" },
];

const STARTER_FIELDS: Omit<QuoteFormFieldDraft, "id">[] = [
  {
    key: "project_type",
    label: "Project type",
    inputType: "TEXT",
    optionsText: "",
    placeholder: "e.g. Wedding, branding, renovation",
    required: true,
  },
  {
    key: "timeline",
    label: "Preferred timeline",
    inputType: "TEXT",
    optionsText: "",
    placeholder: "ASAP, this month, flexible…",
    required: true,
  },
  {
    key: "requirements",
    label: "Key requirements",
    inputType: "TEXTAREA",
    optionsText: "",
    placeholder: "Must-haves, style, constraints…",
    required: true,
  },
];

export function createStarterQuoteFields(): QuoteFormFieldDraft[] {
  return STARTER_FIELDS.map((field) => ({
    ...field,
    id: crypto.randomUUID(),
  }));
}

export function emptyQuoteField(): QuoteFormFieldDraft {
  return {
    id: crypto.randomUUID(),
    key: "",
    label: "",
    inputType: "TEXT",
    optionsText: "",
    placeholder: "",
    required: false,
  };
}

function slugifyKey(label: string) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 48);
}

type QuoteFormBuilderProps = {
  fields: QuoteFormFieldDraft[];
  onChange: (fields: QuoteFormFieldDraft[]) => void;
};

/**
 * Inline builder for the customer quote-request form on a SERVICE discovery.
 */
export function QuoteFormBuilder({ fields, onChange }: QuoteFormBuilderProps) {
  function updateField(
    id: string,
    patch: Partial<QuoteFormFieldDraft>,
  ) {
    onChange(
      fields.map((field) =>
        field.id === id ? { ...field, ...patch } : field,
      ),
    );
  }

  function removeField(id: string) {
    onChange(fields.filter((field) => field.id !== id));
  }

  function moveField(id: string, direction: -1 | 1) {
    const index = fields.findIndex((field) => field.id === id);
    if (index < 0) return;
    const next = index + direction;
    if (next < 0 || next >= fields.length) return;
    const copy = fields.slice();
    const [item] = copy.splice(index, 1);
    copy.splice(next, 0, item!);
    onChange(copy);
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-semibold">Quote form</h2>
        <p className="text-sm text-muted-foreground">
          Choose what customers answer when they request a quote. Keep it short
          — 3 to 6 focused questions work best.
        </p>
      </div>

      <ul className="space-y-3">
        {fields.map((field, index) => (
          <li
            key={field.id}
            className="rounded-2xl border border-border/70 bg-surface p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <GripVertical className="size-4" aria-hidden />
                <span className="text-xs font-medium uppercase tracking-wide">
                  Question {index + 1}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-11"
                  disabled={index === 0}
                  onClick={() => moveField(field.id, -1)}
                >
                  Up
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-11"
                  disabled={index === fields.length - 1}
                  onClick={() => moveField(field.id, 1)}
                >
                  Down
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="min-h-11 min-w-11 text-destructive"
                  onClick={() => removeField(field.id)}
                  aria-label="Remove question"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-3">
              <div className="space-y-2">
                <Label>Label</Label>
                <Input
                  value={field.label}
                  onChange={(e) => {
                    const label = e.target.value;
                    updateField(field.id, {
                      label,
                      key: field.key || slugifyKey(label),
                    });
                  }}
                  placeholder="e.g. Event type"
                  className="min-h-11"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Input type</Label>
                  <select
                    value={field.inputType}
                    onChange={(e) =>
                      updateField(field.id, {
                        inputType: e.target
                          .value as QuoteFormFieldDraft["inputType"],
                      })
                    }
                    className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
                  >
                    {INPUT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Field key</Label>
                  <Input
                    value={field.key}
                    onChange={(e) =>
                      updateField(field.id, {
                        key: slugifyKey(e.target.value) || e.target.value,
                      })
                    }
                    placeholder="event_type"
                    className="min-h-11 font-mono text-sm"
                  />
                </div>
              </div>

              {field.inputType === "SELECT" ? (
                <div className="space-y-2">
                  <Label>Options (comma-separated)</Label>
                  <Input
                    value={field.optionsText}
                    onChange={(e) =>
                      updateField(field.id, { optionsText: e.target.value })
                    }
                    placeholder="Wedding, Portrait, Event, Other"
                    className="min-h-11"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>Placeholder</Label>
                  <Input
                    value={field.placeholder}
                    onChange={(e) =>
                      updateField(field.id, { placeholder: e.target.value })
                    }
                    placeholder="Hint text for customers"
                    className="min-h-11"
                  />
                </div>
              )}

              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(e) =>
                    updateField(field.id, { required: e.target.checked })
                  }
                  className="size-4 rounded border-border"
                />
                Required
              </label>
            </div>
          </li>
        ))}
      </ul>

      {fields.length === 0 ? (
        <div
          className={cn(
            "rounded-2xl border border-dashed border-border/80 px-4 py-8 text-center",
          )}
        >
          <p className="text-sm text-muted-foreground">
            No questions yet. Add fields or start from suggested defaults.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => onChange(createStarterQuoteFields())}
            >
              Use suggested questions
            </Button>
          </div>
        </div>
      ) : null}

      <Button
        type="button"
        variant="outline"
        className="min-h-11 w-full"
        disabled={fields.length >= 12}
        onClick={() => onChange([...fields, emptyQuoteField()])}
      >
        <Plus className="mr-2 size-4" />
        Add question
      </Button>
    </div>
  );
}

export function quoteFieldsToPayload(fields: QuoteFormFieldDraft[]) {
  return fields
    .filter((field) => field.label.trim().length >= 2)
    .map((field) => ({
      key:
        field.key.trim() ||
        slugifyKey(field.label) ||
        `field_${field.id.slice(0, 8)}`,
      label: field.label.trim(),
      inputType: field.inputType,
      options:
        field.inputType === "SELECT"
          ? field.optionsText
              .split(",")
              .map((part) => part.trim())
              .filter(Boolean)
          : undefined,
      placeholder: field.placeholder.trim() || null,
      required: field.required,
    }));
}
