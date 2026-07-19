"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Briefcase,
  Check,
  Clock,
  GraduationCap,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AtlasLocationPicker,
  CategoryPicker,
  CreateContactFields,
  CreateDraftBanner,
  CreateHeader,
  CreateLayout,
  CreateProgress,
  CreatePreviewCard,
  CreatePublishStages,
  CreateReview,
  CreateSectionCard,
  CreateSuccess,
  ListingPhotoUploader,
  buildListingChecklist,
  mediaPayload,
  mediaReady as isMediaReady,
  EVENT_STYLE_SECTIONS,
  publishJson,
  sectionLabel,
  useCreateDraft,
  useCreateOptions,
  useCreateWizard,
  useUnsavedChanges,
  type AtlasLocationValue,
  type CreateDraftMedia,
  type CreateListingBaseDraft,
  type CreateSectionId,
} from "@/features/create";
import { formatPrice } from "@/lib/format";
import { formatSalaryRange } from "@/features/jobs/schemas";
import { cn } from "@/lib/utils";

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

type JobDraft = CreateListingBaseDraft & {
  company: string;
  employmentType: (typeof EMPLOYMENT_TYPES)[number]["value"];
  experienceLevel: (typeof EXPERIENCE_LEVELS)[number]["value"];
  salaryMin: string;
  salaryMax: string;
  requirementTags: string[];
  requirementsExtra: string;
  expiresAt: string;
};

export function CreateJobWizard() {
  const { ownedBusinesses } = useCreateOptions();
  const wizard = useCreateWizard({ sections: EVENT_STYLE_SECTIONS });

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

  const selectedBusiness = ownedBusinesses.find((item) => item.id === businessId);
  const locationId = geo?.locationId ?? "";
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

  const mediaOk = isMediaReady(media, false);
  const titleOk = title.trim().length >= 3;
  const descriptionOk = description.trim().length >= 10;
  const companyOk = company.trim().length >= 2;
  const contactOk =
    whatsapp.trim().length >= 7 && showWhatsApp && Boolean(expiresAt);
  const canReview =
    mediaOk &&
    titleOk &&
    descriptionOk &&
    companyOk &&
    Boolean(locationId) &&
    contactOk;

  const completed = useMemo(() => {
    const ids: CreateSectionId[] = [];
    if (mediaOk) ids.push("media");
    if (titleOk && descriptionOk && companyOk) ids.push("basics");
    if (categoryId) ids.push("category");
    if (locationId) ids.push("location");
    if (businessId) ids.push("business");
    if (employmentType && experienceLevel) ids.push("details");
    if (salaryMin || salaryMax) ids.push("pricing");
    if (contactOk) ids.push("contact");
    if (canReview) ids.push("review");
    return ids;
  }, [
    mediaOk,
    titleOk,
    descriptionOk,
    companyOk,
    categoryId,
    locationId,
    businessId,
    employmentType,
    experienceLevel,
    salaryMin,
    salaryMax,
    contactOk,
    canReview,
  ]);

  const syncCompleted = wizard.syncCompleted;
  useEffect(() => {
    syncCompleted(completed);
  }, [completed, syncCompleted]);

  useEffect(() => {
    if (businessId && selectedBusiness?.whatsapp && !whatsapp) {
      setWhatsapp(selectedBusiness.whatsapp);
    }
    if (businessId && selectedBusiness?.name && !company) {
      setCompany(selectedBusiness.name);
    }
  }, [businessId, selectedBusiness, whatsapp, company]);

  const getDraft = useCallback(
    (): JobDraft => ({
      media: media.map(({ file: _file, ...rest }) => rest),
      title,
      description,
      categoryId,
      geo,
      businessId,
      whatsapp,
      showWhatsApp,
      company,
      employmentType,
      experienceLevel,
      salaryMin,
      salaryMax,
      requirementTags,
      requirementsExtra,
      expiresAt,
    }),
    [
      media,
      title,
      description,
      categoryId,
      geo,
      businessId,
      whatsapp,
      showWhatsApp,
      company,
      employmentType,
      experienceLevel,
      salaryMin,
      salaryMax,
      requirementTags,
      requirementsExtra,
      expiresAt,
    ],
  );

  const applyDraft = useCallback((data: JobDraft) => {
    setMedia(data.media ?? []);
    setTitle(data.title ?? "");
    setDescription(data.description ?? "");
    setCategoryId(data.categoryId ?? "");
    setGeo(data.geo ?? null);
    setBusinessId(data.businessId ?? "");
    setWhatsapp(data.whatsapp ?? "");
    setShowWhatsApp(data.showWhatsApp ?? true);
    setCompany(data.company ?? "");
    setEmploymentType(data.employmentType ?? "FULL_TIME");
    setExperienceLevel(data.experienceLevel ?? "ANY");
    setSalaryMin(data.salaryMin ?? "");
    setSalaryMax(data.salaryMax ?? "");
    setRequirementTags(data.requirementTags ?? []);
    setRequirementsExtra(data.requirementsExtra ?? "");
    setExpiresAt(data.expiresAt ?? "");
  }, []);

  const draft = useCreateDraft<JobDraft>({
    contentType: "JOB",
    getData: getDraft,
    applyData: applyDraft,
    watchKey: JSON.stringify({
      title,
      description,
      company,
      categoryId,
      locationId,
      businessId,
      whatsapp,
      showWhatsApp,
      employmentType,
      experienceLevel,
      salaryMin,
      salaryMax,
      requirementTags,
      requirementsExtra,
      expiresAt,
      media: media.map((m) => m.localId + (m.url ?? "")),
    }),
    disabled: wizard.phase === "success" || wizard.phase === "publishing",
  });

  useUnsavedChanges(
    wizard.phase === "edit" && (title.length > 0 || media.length > 0),
  );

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

  const checklist = buildListingChecklist({
    mediaOk,
    titleOk,
    descriptionOk,
    categoryOk: true,
    locationOk: Boolean(locationId),
    contactOk,
    mediaCount: media.length,
  });

  function toggleRequirement(tag: string) {
    setRequirementTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }

  async function publish() {
    try {
      await wizard.runPublish(async () => {
        const data = await publishJson<{ id: string }>("/api/v1/jobs", {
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
          media: mediaPayload(media),
        });
        draft.clearDraft();
        toast.success("Job published");
        return data;
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publish failed");
    }
  }

  if (wizard.phase === "publishing") {
    return (
      <CreateLayout>
        <CreateHeader eyebrow="Create · Job" title="Publishing…" />
        <CreatePublishStages stage={wizard.publishStage} />
      </CreateLayout>
    );
  }

  if (wizard.phase === "success" && wizard.publishedId) {
    return (
      <CreateLayout>
        <CreateSuccess
          title="Your job is live"
          description="Candidates nearby can discover this role in the feed, search, and Jobs."
          viewHref={`/job/${wizard.publishedId}`}
          createAnotherHref="/create/job"
        />
      </CreateLayout>
    );
  }

  if (wizard.phase === "review") {
    return (
      <CreateLayout>
        <CreateReview
          eyebrow="Create · Job"
          discovery={previewCard}
          checklist={checklist}
          onEdit={wizard.goEdit}
          onPublish={() => void publish()}
          publishing={wizard.publishing}
          canPublish={canReview}
          publishLabel="Publish job"
          editLabel="Edit job"
          summary={
            <>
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
                {salaryPreview ? (
                  <li>{salaryPreview}</li>
                ) : (
                  <li>Salary not listed</li>
                )}
                <li>
                  Closes{" "}
                  {expiresAt ? new Date(expiresAt).toLocaleString() : "—"}
                </li>
              </ul>
            </>
          }
        />
      </CreateLayout>
    );
  }

  return (
    <CreateLayout>
      <CreateHeader
        eyebrow="Create · Job"
        title="Post a job"
        description="A clear role listing — candidates discover it, then message on WhatsApp."
      />

      <CreateProgress
        currentIndex={wizard.progress.currentIndex}
        total={wizard.progress.total}
        percent={wizard.progress.percent}
        remainingMinutes={wizard.progress.remainingMinutes}
        currentLabel={sectionLabel(completed[completed.length - 1])}
      />

      {draft.hasRestorableDraft ? (
        <CreateDraftBanner
          label={draft.draftLabel}
          onRestore={() => {
            draft.restoreDraft();
            toast.success("Draft restored");
          }}
          onDiscard={() => {
            draft.clearDraft();
            toast.message("Draft cleared");
          }}
        />
      ) : null}

      <CreateSectionCard
        id="photos"
        title="Cover photo"
        description="Optional — a workplace or brand image helps your post stand out."
      >
        <ListingPhotoUploader media={media} setMedia={setMedia} optional />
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
              onChange={(e) =>
                setSalaryMin(e.target.value.replace(/[^\d.]/g, ""))
              }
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
              onChange={(e) =>
                setSalaryMax(e.target.value.replace(/[^\d.]/g, ""))
              }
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

      <CreatePreviewCard
        discovery={previewCard}
        summary={
          <p className="text-muted-foreground">
            Live Atlas card — updates as you type.
          </p>
        }
      />

      <CreateSectionCard
        id="publish"
        title="Publish"
        description="Review a live card preview before the role goes public."
      >
        <Button
          type="button"
          className="min-h-11 w-full"
          disabled={!canReview}
          onClick={wizard.goReview}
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
    </CreateLayout>
  );
}
