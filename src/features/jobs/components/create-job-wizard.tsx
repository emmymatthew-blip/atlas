"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Briefcase,
  Check,
  Clock,
  GraduationCap,
  Loader2,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import {
  AtlasLocationPicker,
  CategoryPicker,
  CreateContactFields,
  CreateSectionCard,
  ListingPhotoUploader,
  type AtlasLocationValue,
  type CreateDraftMedia,
} from "@/features/create";
import { formatPrice } from "@/lib/format";
import { formatSalaryRange } from "@/features/jobs/schemas";
import { cn } from "@/lib/utils";

type Option = { id: string; name: string; ownerId?: string; whatsapp?: string | null };
type Phase = "edit" | "review";

const EMPLOYMENT_TYPES = [
  {
    value: "FULL_TIME",
    label: "Full-time",
    description: "Permanent weekday role",
    icon: Briefcase,
  },
  {
    value: "PART_TIME",
    label: "Part-time",
    description: "Fewer hours / flexible",
    icon: Clock,
  },
  {
    value: "CONTRACT",
    label: "Contract",
    description: "Fixed-term engagement",
    icon: Sparkles,
  },
  {
    value: "INTERNSHIP",
    label: "Internship",
    description: "Learning-focused role",
    icon: GraduationCap,
  },
  {
    value: "TEMPORARY",
    label: "Temporary",
    description: "Short cover or project",
    icon: UserRound,
  },
] as const;

const EXPERIENCE_LEVELS = [
  { value: "ANY", label: "Any" },
  { value: "ENTRY", label: "Entry" },
  { value: "MID", label: "Mid" },
  { value: "SENIOR", label: "Senior" },
  { value: "EXECUTIVE", label: "Executive" },
] as const;

const REQUIREMENT_PRESETS = [
  "On-site",
  "Hybrid",
  "Remote OK",
  "Portfolio required",
  "Degree preferred",
  "2+ years experience",
  "Driver’s license",
  "Immediate start",
] as const;

export function CreateJobWizard() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("edit");
  const [categories, setCategories] = useState<Option[]>([]);
  const [businesses, setBusinesses] = useState<Option[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [media, setMedia] = useState<CreateDraftMedia[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [company, setCompany] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [geo, setGeo] = useState<AtlasLocationValue | null>(null);
  const [businessId, setBusinessId] = useState("");
  const [employmentType, setEmploymentType] =
    useState<(typeof EMPLOYMENT_TYPES)[number]["value"]>("FULL_TIME");
  const [experienceLevel, setExperienceLevel] =
    useState<(typeof EXPERIENCE_LEVELS)[number]["value"]>("ANY");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [requirementTags, setRequirementTags] = useState<string[]>([]);
  const [requirementsExtra, setRequirementsExtra] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [showWhatsApp, setShowWhatsApp] = useState(true);
  const [expiresAt, setExpiresAt] = useState("");
  const [publishing, setPublishing] = useState(false);

  const ownedBusinesses = useMemo(
    () => businesses.filter((b) => b.ownerId === currentUserId),
    [businesses, currentUserId],
  );
  const locationId = geo?.locationId ?? "";
  const selectedBusiness = ownedBusinesses.find((item) => item.id === businessId);
  const mediaReady = media.every((item) => !item.uploading && item.url);
  const requirementsText = [
    ...requirementTags,
    requirementsExtra.trim(),
  ]
    .filter(Boolean)
    .join("\n");

  const salaryPreview = formatSalaryRange({
    salaryMin: salaryMin || null,
    salaryMax: salaryMax || null,
    currency: "NGN",
  });

  useEffect(() => {
    void Promise.all([
      fetch("/api/v1/meta/create-options").then((r) => r.json()),
      fetch("/api/v1/me")
        .then((r) => r.json())
        .catch(() => null),
    ]).then(([options, me]) => {
      if (options.success) {
        setCategories(options.data.categories ?? []);
        setBusinesses(options.data.businesses ?? []);
      }
      if (me?.success && me.data?.id) setCurrentUserId(me.data.id);
    });
  }, []);

  useEffect(() => {
    if (businessId && selectedBusiness?.whatsapp && !whatsapp) {
      setWhatsapp(selectedBusiness.whatsapp);
    }
    if (businessId && selectedBusiness?.name && !company) {
      setCompany(selectedBusiness.name);
    }
  }, [businessId, selectedBusiness, whatsapp, company]);

  const canReview =
    mediaReady &&
    title.trim().length >= 3 &&
    description.trim().length >= 10 &&
    company.trim().length >= 2 &&
    Boolean(locationId) &&
    whatsapp.trim().length >= 7 &&
    showWhatsApp &&
    Boolean(expiresAt);

  const previewCard = useMemo(
    () => ({
      id: "job-preview",
      type: "JOB",
      title: title.trim() || "Your job title",
      description: description.trim() || null,
      whatsapp: showWhatsApp ? whatsapp.trim() || null : null,
      price: salaryMin || salaryMax || null,
      currency: "NGN",
      media: media.map((item) => ({
        id: item.localId,
        url: item.url || item.previewUrl,
        thumbnailUrl: item.thumbnailUrl ?? item.previewUrl,
        type: "IMAGE" as const,
      })),
      location: geo
        ? { city: geo.label, country: geo.formattedAddress ?? "" }
        : null,
      place: geo?.placeId ? { name: geo.label } : null,
      business: selectedBusiness
        ? {
            id: selectedBusiness.id,
            name: selectedBusiness.name,
            whatsapp: selectedBusiness.whatsapp,
          }
        : company.trim()
          ? { name: company.trim() }
          : null,
    }),
    [
      title,
      description,
      showWhatsApp,
      whatsapp,
      salaryMin,
      salaryMax,
      media,
      geo,
      selectedBusiness,
      company,
    ],
  );

  function toggleRequirement(tag: string) {
    setRequirementTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }

  async function publish() {
    setPublishing(true);
    try {
      const response = await fetch("/api/v1/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          company: company.trim(),
          categoryId: categoryId || null,
          locationId,
          placeId: geo?.placeId ?? null,
          businessId: businessId || null,
          employmentType,
          experienceLevel,
          salaryMin: salaryMin ? Number(salaryMin) : null,
          salaryMax: salaryMax ? Number(salaryMax) : null,
          requirements: requirementsText || null,
          whatsapp: whatsapp.trim(),
          expiresAt: new Date(expiresAt).toISOString(),
          media: media.map((item, index) => ({
            url: item.url,
            thumbnailUrl: item.thumbnailUrl ?? null,
            type: item.type,
            width: item.width ?? null,
            height: item.height ?? null,
            sizeBytes: item.sizeBytes ?? null,
            mimeType: item.mimeType ?? null,
            sortOrder: index,
          })),
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Could not publish job");
      }
      toast.success("Job published");
      router.push(`/job/${payload.data.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publish failed");
    } finally {
      setPublishing(false);
    }
  }

  if (phase === "review") {
    return (
      <div className="atlas-optical-center mx-auto w-full max-w-lg space-y-5 pb-[calc(var(--mobile-nav-height)+6rem)] md:pb-10">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Create · Job
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Review before publish
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Preview how candidates will see this role on Atlas.
          </p>
        </div>

        <CreateSectionCard title="Live preview">
          <DiscoveryCardFrame size="preview" discovery={previewCard} />
          <div className="rounded-2xl border border-border/70 bg-muted/20 p-3 text-sm">
            <p className="font-medium">Role summary</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>{company.trim()}</li>
              <li>
                {
                  EMPLOYMENT_TYPES.find((item) => item.value === employmentType)
                    ?.label
                }
                {" · "}
                {
                  EXPERIENCE_LEVELS.find(
                    (item) => item.value === experienceLevel,
                  )?.label
                }{" "}
                level
              </li>
              {salaryPreview ? <li>{salaryPreview}</li> : <li>Salary not listed</li>}
              <li>Closes {expiresAt ? new Date(expiresAt).toLocaleString() : "—"}</li>
            </ul>
          </div>
        </CreateSectionCard>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 flex-1"
            onClick={() => setPhase("edit")}
          >
            <ArrowLeft className="size-4" />
            Edit job
          </Button>
          <Button
            type="button"
            className="min-h-11 flex-1"
            disabled={publishing || !canReview}
            onClick={() => void publish()}
          >
            {publishing ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Publishing…
              </>
            ) : (
              "Publish job"
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-lg space-y-5 pb-[calc(var(--mobile-nav-height)+6rem)] md:pb-10">
      <div>
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Create · Job
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Post a job
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A clear role listing — candidates discover it, then message on WhatsApp.
        </p>
      </div>

      <CreateSectionCard
        id="photos"
        title="Cover photo"
        description="Optional — a workplace or brand image helps your post stand out."
      >
        <ListingPhotoUploader
          media={media}
          setMedia={setMedia}
          optional
        />
      </CreateSectionCard>

      <CreateSectionCard
        id="basics"
        title="Basic information"
        description="Role title, company, and what the job involves."
      >
        <div className="space-y-2">
          <Label htmlFor="job-title">Job title</Label>
          <Input
            id="job-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Frontend developer"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company">Company</Label>
          <Input
            id="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company or business name"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="job-description">Description</Label>
          <textarea
            id="job-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder="Day-to-day work, team, and what success looks like…"
            className="w-full rounded-xl border border-input bg-transparent px-3 py-2.5 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
        <div className="space-y-2">
          <Label>Category (optional)</Label>
          <CategoryPicker
            discoveryType="JOB"
            title={title}
            description={description}
            value={categoryId}
            onChange={setCategoryId}
            optional
          />
        </div>
      </CreateSectionCard>

      <CreateSectionCard
        id="role"
        title="Role details"
        description="Employment type and experience level."
      >
        <div className="space-y-2">
          <Label>Employment type</Label>
          <div role="radiogroup" aria-label="Employment type" className="grid gap-2.5">
            {EMPLOYMENT_TYPES.map((item) => {
              const Icon = item.icon;
              const selected = employmentType === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setEmploymentType(item.value)}
                  className={cn(
                    "flex min-h-14 items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all",
                    selected
                      ? "border-primary bg-primary/[0.07] ring-1 ring-primary/25"
                      : "border-border/80 hover:border-primary/35 hover:bg-muted/40",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl",
                      selected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">
                      {item.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                  {selected ? <Check className="mt-1 size-4 text-primary" /> : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Experience level</Label>
          <div
            role="tablist"
            aria-label="Experience level"
            className="grid grid-cols-5 gap-1 rounded-2xl border border-border/80 bg-muted/30 p-1"
          >
            {EXPERIENCE_LEVELS.map((item) => {
              const selected = experienceLevel === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setExperienceLevel(item.value)}
                  className={cn(
                    "min-h-11 rounded-xl px-1 text-center text-xs font-medium sm:text-sm",
                    selected
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </CreateSectionCard>

      <CreateSectionCard
        id="compensation"
        title="Compensation"
        description="Optional salary range in Naira — honesty attracts better applicants."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="salary-min">Minimum (NGN)</Label>
            <Input
              id="salary-min"
              inputMode="decimal"
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value.replace(/[^\d.]/g, ""))}
              placeholder="0"
              className="h-11 rounded-xl tabular-nums"
            />
            {salaryMin ? (
              <p className="text-xs text-muted-foreground">
                From {formatPrice(salaryMin, "NGN")}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="salary-max">Maximum (NGN)</Label>
            <Input
              id="salary-max"
              inputMode="decimal"
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value.replace(/[^\d.]/g, ""))}
              placeholder="0"
              className="h-11 rounded-xl tabular-nums"
            />
            {salaryMax ? (
              <p className="text-xs text-muted-foreground">
                Up to {formatPrice(salaryMax, "NGN")}
              </p>
            ) : null}
          </div>
        </div>
        {salaryPreview ? (
          <p className="text-sm font-medium">Shows as {salaryPreview}</p>
        ) : null}
      </CreateSectionCard>

      <CreateSectionCard
        id="requirements"
        title="Requirements"
        description="Select common tags and add any extras."
      >
        <div className="flex flex-wrap gap-2">
          {REQUIREMENT_PRESETS.map((tag) => {
            const selected = requirementTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleRequirement(tag)}
                className={cn(
                  "inline-flex min-h-10 items-center rounded-full border px-3.5 text-sm font-medium",
                  selected
                    ? "border-primary bg-primary/10"
                    : "border-border/80 text-muted-foreground hover:border-primary/35",
                )}
              >
                {tag}
              </button>
            );
          })}
        </div>
        <textarea
          value={requirementsExtra}
          onChange={(e) => setRequirementsExtra(e.target.value)}
          rows={3}
          placeholder="Additional skills, tools, or must-haves…"
          className="w-full rounded-xl border border-input bg-transparent px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      </CreateSectionCard>

      <CreateSectionCard id="location" title="Location">
        <AtlasLocationPicker value={geo} onChange={setGeo} />
      </CreateSectionCard>

      <CreateSectionCard id="contact" title="Contact & closing">
        <CreateContactFields
          businesses={ownedBusinesses}
          businessId={businessId}
          onBusinessChange={setBusinessId}
          whatsapp={whatsapp}
          onWhatsappChange={setWhatsapp}
          showWhatsApp={showWhatsApp}
          onShowWhatsAppChange={setShowWhatsApp}
          expiresAt={expiresAt}
          onExpiresAtChange={setExpiresAt}
          expiresLabel="Application deadline"
          expiresRequired
        />
      </CreateSectionCard>

      <CreateSectionCard
        id="publish"
        title="Publish"
        description="Review a live card preview before the role goes public."
      >
        <Button
          type="button"
          className="min-h-11 w-full"
          disabled={!canReview}
          onClick={() => {
            setPhase("review");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          Review job
        </Button>
        {!canReview ? (
          <p className="text-center text-xs text-muted-foreground">
            Add title, description, company, location, WhatsApp, and a deadline
            to continue.
          </p>
        ) : null}
      </CreateSectionCard>
    </div>
  );
}
