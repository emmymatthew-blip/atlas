"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  BUDGET_OPTIONS,
  type BudgetOption,
} from "@/features/quotes/schemas";
import {
  resolveServiceQuestions,
  type ServiceQuestionDef,
} from "@/features/quotes/utils/service-questions";
import { trackClientEvent } from "@/features/analytics";
import { getApiErrorMessage } from "@/services";

type AttachmentDraft = {
  url: string;
  type: "IMAGE" | "DOCUMENT";
  thumbnailUrl?: string | null;
  fileName?: string | null;
  mimeType?: string | null;
  sizeBytes?: number | null;
  sortOrder: number;
};

type QuoteRequestWizardProps = {
  discoveryId: string;
  serviceTitle: string;
  categorySlug?: string | null;
  categoryId?: string | null;
  businessName?: string | null;
};

const STEPS = ["Project", "Details", "Budget", "References", "Review"] as const;

export function QuoteRequestWizard({
  discoveryId,
  serviceTitle,
  categorySlug,
  businessName,
}: QuoteRequestWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [dbQuestions, setDbQuestions] = useState<
    Array<{
      questionKey: string;
      questionLabel: string;
      inputType: string;
      options?: unknown;
      placeholder?: string | null;
      required: boolean;
      sortOrder: number;
      id: string;
    }>
  >([]);
  const questions = useMemo(
    () => resolveServiceQuestions(categorySlug, dbQuestions),
    [categorySlug, dbQuestions],
  );

  const [title, setTitle] = useState(`Quote for ${serviceTitle}`);
  const [description, setDescription] = useState("");
  const [projectDate, setProjectDate] = useState("");
  const [locationText, setLocationText] = useState("");
  const [timeline, setTimeline] = useState("");
  const [budgetOption, setBudgetOption] = useState<BudgetOption | "">("NOT_SURE");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<AttachmentDraft[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (discoveryId) params.set("discoveryId", discoveryId);
    if (categorySlug) params.set("categorySlug", categorySlug);
    void fetch(`/api/v1/quotes/questions?${params.toString()}`)
      .then((r) => r.json())
      .then((payload) => {
        if (payload.success) setDbQuestions(payload.data ?? []);
      })
      .catch(() => undefined);
  }, [categorySlug, discoveryId]);

  function setAnswer(key: string, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  function canAdvance() {
    if (step === 0) {
      return title.trim().length >= 3 && description.trim().length >= 10;
    }
    if (step === 1) {
      return questions
        .filter((q) => q.required)
        .every((q) => (answers[q.key] ?? "").trim().length > 0);
    }
    return true;
  }

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const next: AttachmentDraft[] = [];
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        if (!file) continue;
        if (attachments.length + next.length >= 10) {
          toast.error("Up to 10 reference files.");
          break;
        }
        const isImage = file.type.startsWith("image/");
        const form = new FormData();
        form.append("file", file);
        form.append("bucket", "quotes");
        form.append("sortOrder", String(attachments.length + next.length));
        const res = await fetch("/api/v1/media/upload", {
          method: "POST",
          body: form,
        });
        const payload = await res.json();
        if (!res.ok || !payload.success) {
          throw new Error(payload?.error?.message ?? "Upload failed");
        }
        next.push({
          url: payload.data.url,
          type: isImage ? "IMAGE" : "DOCUMENT",
          thumbnailUrl: payload.data.thumbnailUrl,
          fileName: file.name,
          mimeType: payload.data.mimeType ?? file.type,
          sizeBytes: payload.data.sizeBytes ?? file.size,
          sortOrder: attachments.length + next.length,
        });
      }
      setAttachments((prev) => [...prev, ...next]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    setSubmitting(true);
    try {
      const answerPayload = questions
        .map((q, index) => {
          const answer = (answers[q.key] ?? "").trim();
          if (!answer) return null;
          const dbQ = dbQuestions.find((row) => row.questionKey === q.key);
          return {
            questionId: dbQ?.id ?? null,
            questionKey: q.key,
            questionLabel: q.label,
            answer,
            sortOrder: index,
          };
        })
        .filter(Boolean);

      const res = await fetch("/api/v1/quotes/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discoveryId,
          title: title.trim(),
          description: description.trim(),
          projectDate: projectDate
            ? new Date(projectDate).toISOString()
            : null,
          locationText: locationText.trim() || null,
          timeline: timeline.trim() || answers.timeline || null,
          budgetOption: budgetOption || null,
          answers: answerPayload,
          attachments,
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        throw new Error(getApiErrorMessage(payload, "Could not submit"));
      }
      trackClientEvent({
        event: "quote_request_submitted",
        properties: {
          quote_request_id: payload.data.id,
          discovery_id: discoveryId,
        },
      });
      toast.success("Quote request sent");
      router.push(`/quotes/${payload.data.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submit failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 pb-[calc(var(--mobile-nav-height)+5rem)]">
      <div className="space-y-1">
        <p className="text-caption uppercase tracking-[0.14em] text-muted-foreground">
          Request a quote
        </p>
        <h1 className="font-display text-2xl font-semibold">
          {businessName ? `${businessName}` : serviceTitle}
        </h1>
        <p className="text-sm text-muted-foreground">
          Tell the provider what you need — they’ll reply with a professional quote.
        </p>
      </div>

      <ol className="flex gap-1">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              index <= step ? "bg-primary" : "bg-muted",
            )}
            aria-label={label}
          />
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="space-y-4"
        >
          {step === 0 ? (
            <>
              <div className="space-y-2">
                <Label>Service</Label>
                <Input value={serviceTitle} readOnly className="min-h-11 bg-muted/40" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="qr-title">Project title</Label>
                <Input
                  id="qr-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="min-h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="qr-desc">Describe your project</Label>
                <textarea
                  id="qr-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  className="min-h-[120px] w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  placeholder="Scope, goals, and anything the provider should know."
                />
              </div>
            </>
          ) : null}

          {step === 1 ? (
            <div className="space-y-4">
              {questions.map((q) => (
                <QuestionField
                  key={q.key}
                  question={q}
                  value={answers[q.key] ?? ""}
                  onChange={(v) => setAnswer(q.key, v)}
                />
              ))}
              <div className="space-y-2">
                <Label htmlFor="qr-date">Preferred date</Label>
                <Input
                  id="qr-date"
                  type="date"
                  value={projectDate}
                  onChange={(e) => setProjectDate(e.target.value)}
                  className="min-h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="qr-location">Location</Label>
                <Input
                  id="qr-location"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  placeholder="Area or address"
                  className="min-h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="qr-timeline">Timeline</Label>
                <Input
                  id="qr-timeline"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="When do you need this done?"
                  className="min-h-11"
                />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="grid gap-2">
              {BUDGET_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setBudgetOption(opt.value)}
                  className={cn(
                    "min-h-11 rounded-2xl border px-4 py-3 text-left text-sm transition-colors",
                    budgetOption === opt.value
                      ? "border-primary bg-primary/10"
                      : "border-border/70 hover:border-border",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-3">
              <label className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border/80 bg-muted/30 px-4 py-10 text-center">
                {uploading ? (
                  <Loader2 className="size-5 animate-spin text-primary" />
                ) : (
                  <Upload className="size-5 text-muted-foreground" />
                )}
                <span className="text-sm text-muted-foreground">
                  Upload images or documents
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
                  multiple
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => void uploadFiles(e.target.files)}
                />
              </label>
              {attachments.length > 0 ? (
                <ul className="grid grid-cols-3 gap-2">
                  {attachments.map((file) => (
                    <li key={file.url} className="relative overflow-hidden rounded-xl border border-border/60">
                      {file.type === "IMAGE" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={file.thumbnailUrl || file.url}
                          alt=""
                          className="aspect-square w-full object-cover"
                        />
                      ) : (
                        <div className="flex aspect-square items-center justify-center bg-muted p-2 text-center text-xs">
                          {file.fileName ?? "Document"}
                        </div>
                      )}
                      <button
                        type="button"
                        className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
                        onClick={() =>
                          setAttachments((prev) =>
                            prev.filter((a) => a.url !== file.url),
                          )
                        }
                        aria-label="Remove"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-3 rounded-2xl border border-border/70 bg-surface p-4 text-sm">
              <p>
                <span className="text-muted-foreground">Service:</span>{" "}
                {serviceTitle}
              </p>
              <p>
                <span className="text-muted-foreground">Project:</span> {title}
              </p>
              <p className="whitespace-pre-wrap text-muted-foreground">
                {description}
              </p>
              <p>
                <span className="text-muted-foreground">Budget:</span>{" "}
                {BUDGET_OPTIONS.find((o) => o.value === budgetOption)?.label ??
                  "—"}
              </p>
              <p>
                <span className="text-muted-foreground">References:</span>{" "}
                {attachments.length}
              </p>
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/95 px-4 py-3 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div
          className="mx-auto flex max-w-md items-center gap-2"
          style={{ paddingBottom: "max(0.25rem, env(safe-area-inset-bottom))" }}
        >
          {step > 0 ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => setStep((s) => s - 1)}
              disabled={submitting}
            >
              <ChevronLeft className="size-4" />
              Back
            </Button>
          ) : null}
          <div className="flex-1" />
          {step < STEPS.length - 1 ? (
            <Button
              type="button"
              className="min-h-11"
              onClick={() => {
                if (!canAdvance()) {
                  toast.error("Please complete the required fields.");
                  return;
                }
                setStep((s) => s + 1);
              }}
            >
              Continue
              <ChevronRight className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              className="min-h-11"
              disabled={submitting}
              onClick={() => void submit()}
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              Submit request
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function QuestionField({
  question,
  value,
  onChange,
}: {
  question: ServiceQuestionDef;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = `q-${question.key}`;
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {question.label}
        {question.required ? " *" : ""}
      </Label>
      {question.inputType === "SELECT" && question.options ? (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
        >
          <option value="">Select…</option>
          {question.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : question.inputType === "TEXTAREA" ? (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          placeholder={question.placeholder}
          className="min-h-[88px] w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      ) : (
        <Input
          id={id}
          type={question.inputType === "NUMBER" ? "number" : "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder}
          className="min-h-11"
        />
      )}
    </div>
  );
}
