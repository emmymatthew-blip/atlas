"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Building2,
  Check,
  ImagePlus,
  Loader2,
  Globe,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AtlasLocationPicker,
  CategoryPicker,
  CreateSectionCard,
  type AtlasLocationValue,
} from "@/features/create";
import { cn } from "@/lib/utils";

type Option = { id: string; name: string };
type Phase = "edit" | "review";

export function CreateBusinessWizard() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("edit");
  const [categories, setCategories] = useState<Option[]>([]);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [secondaryCategoryId, setSecondaryCategoryId] = useState("");
  const [specialtiesText, setSpecialtiesText] = useState("");
  const [description, setDescription] = useState("");
  const [geo, setGeo] = useState<AtlasLocationValue | null>(null);
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [showWhatsApp, setShowWhatsApp] = useState(true);
  const [website, setWebsite] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState<"logo" | "cover" | null>(null);
  const [publishing, setPublishing] = useState(false);

  const locationId = geo?.locationId ?? "";
  const selectedCategory = categories.find((item) => item.id === categoryId);

  useEffect(() => {
    void fetch("/api/v1/meta/create-options")
      .then((r) => r.json())
      .then((payload) => {
        if (payload.success) {
          setCategories(payload.data.categories ?? []);
        }
      })
      .catch(() => undefined);
  }, []);

  async function uploadImage(file: File, kind: "logo" | "cover") {
    setUploading(kind);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("bucket", "businesses");
      const response = await fetch("/api/v1/media/upload", {
        method: "POST",
        body: form,
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Upload failed");
      }
      if (kind === "logo") setLogoUrl(payload.data.url);
      else setCoverUrl(payload.data.url);
      toast.success(kind === "logo" ? "Logo uploaded" : "Cover uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  const canReview =
    name.trim().length >= 2 &&
    Boolean(categoryId) &&
    description.trim().length >= 10 &&
    Boolean(locationId) &&
    whatsapp.trim().length >= 7 &&
    showWhatsApp;

  async function publish() {
    setPublishing(true);
    try {
      const response = await fetch("/api/v1/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          categoryId,
          secondaryCategoryIds: secondaryCategoryId
            ? [secondaryCategoryId]
            : [],
          specialties: specialtiesText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 12),
          description: description.trim(),
          locationId,
          placeId: geo?.placeId ?? null,
          phone: phone.trim() || null,
          whatsapp: whatsapp.trim(),
          website: website.trim() || null,
          logoUrl,
          coverUrl,
          publish: true,
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(
          payload?.error?.message ?? "Could not create business",
        );
      }
      toast.success("Business published");
      router.push(`/business/${payload.data.slug}`);
      router.refresh();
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
            Create · Business
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Review before publish
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirm how your business profile will appear on Atlas.
          </p>
        </div>

        <CreateSectionCard title="Profile preview">
          <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/40">
            <div className="relative h-28 bg-muted">
              {coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverUrl}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
                  Cover image
                </div>
              )}
              <div className="absolute -bottom-8 left-4">
                <div className="flex size-16 items-center justify-center overflow-hidden rounded-2xl border-2 border-background bg-muted shadow-md">
                  {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <Building2 className="size-6 text-muted-foreground" />
                  )}
                </div>
              </div>
            </div>
            <div className="space-y-2 px-4 pt-10 pb-4">
              <h2 className="font-display text-xl font-semibold tracking-tight">
                {name.trim() || "Business name"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {[selectedCategory?.name, geo?.label]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {description.trim()}
              </p>
            </div>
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
            Edit profile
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
              "Publish profile"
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
          Create · Business
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Create your business
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Build a discoverable profile — then attach products, services, and
          deals.
        </p>
      </div>

      <CreateSectionCard
        id="brand"
        title="Brand visuals"
        description="Logo and cover make your profile feel established."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label
            className={cn(
              "flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border/80 bg-muted/20 px-3 py-6 text-sm transition-colors",
              "hover:border-primary/40 hover:bg-primary/5",
            )}
          >
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt="Logo"
                className="size-20 rounded-2xl object-cover"
              />
            ) : (
              <ImagePlus className="size-6 text-muted-foreground" />
            )}
            <span className="font-medium">
              {uploading === "logo" ? "Uploading…" : "Upload logo"}
            </span>
            <span className="text-xs text-muted-foreground">Square works best</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={Boolean(uploading)}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadImage(file, "logo");
                e.target.value = "";
              }}
            />
          </label>
          <label
            className={cn(
              "flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border/80 bg-muted/20 px-3 py-6 text-sm transition-colors",
              "hover:border-primary/40 hover:bg-primary/5",
            )}
          >
            {coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={coverUrl}
                alt="Cover"
                className="h-20 w-full rounded-xl object-cover"
              />
            ) : (
              <ImagePlus className="size-6 text-muted-foreground" />
            )}
            <span className="font-medium">
              {uploading === "cover" ? "Uploading…" : "Upload cover"}
            </span>
            <span className="text-xs text-muted-foreground">Wide banner</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={Boolean(uploading)}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadImage(file, "cover");
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </CreateSectionCard>

      <CreateSectionCard
        id="basics"
        title="Basic information"
        description="Name and story customers see first."
      >
        <div className="space-y-2">
          <Label htmlFor="business-name">Business name</Label>
          <Input
            id="business-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sunrise Kitchen"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="business-description">About</Label>
          <textarea
            id="business-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full rounded-xl border border-input bg-transparent px-3 py-2.5 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            placeholder="Tell customers what you offer and why they should discover you."
          />
          <p className="text-xs text-muted-foreground">
            {description.trim().length}/2000 · min 10 characters
          </p>
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <CategoryPicker
            label="Primary category"
            discoveryType="BUSINESS"
            title={name}
            description={description}
            value={categoryId}
            onChange={setCategoryId}
          />
          <CategoryPicker
            label="Secondary category (optional)"
            discoveryType="BUSINESS"
            title={name}
            description={description}
            value={secondaryCategoryId}
            onChange={setSecondaryCategoryId}
            optional
          />
          <div className="space-y-2">
            <Label htmlFor="business-specialties">Specialties</Label>
            <Input
              id="business-specialties"
              value={specialtiesText}
              onChange={(e) => setSpecialtiesText(e.target.value)}
              placeholder="e.g. Wedding photography, Drone, Studio"
              className="h-11 rounded-xl"
            />
            <p className="text-xs text-muted-foreground">
              Comma-separated tags that describe your niche.
            </p>
          </div>
        </div>
      </CreateSectionCard>

      <CreateSectionCard id="location" title="Location">
        <AtlasLocationPicker value={geo} onChange={setGeo} />
      </CreateSectionCard>

      <CreateSectionCard
        id="contact"
        title="Contact"
        description="WhatsApp is how customers reach you from Atlas."
      >
        <div className="space-y-3 rounded-2xl border border-border/70 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">WhatsApp</p>
              <p className="text-xs text-muted-foreground">Required · visible on profile</p>
            </div>
            <button
              type="button"
              aria-pressed={showWhatsApp}
              onClick={() => setShowWhatsApp((v) => !v)}
              className={cn(
                "inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-medium",
                showWhatsApp
                  ? "border-primary/40 bg-primary/10"
                  : "border-border text-muted-foreground",
              )}
            >
              {showWhatsApp ? "Visible" : "Hidden"}
            </button>
          </div>
          <Input
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+234…"
            className="h-11 rounded-xl"
            disabled={!showWhatsApp}
          />
          {!showWhatsApp ? (
            <p className="text-xs text-amber-500/90">
              WhatsApp must be visible to publish a business profile.
            </p>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-1.5">
              <Phone className="size-3.5" />
              Phone (optional)
            </Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234…"
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="website" className="flex items-center gap-1.5">
              <Globe className="size-3.5" />
              Website (optional)
            </Label>
            <Input
              id="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://"
              className="h-11 rounded-xl"
            />
          </div>
        </div>
      </CreateSectionCard>

      <CreateSectionCard
        id="publish"
        title="Publish"
        description="Review your profile card before it goes live."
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
          Review profile
        </Button>
        {!canReview ? (
          <p className="text-center text-xs text-muted-foreground">
            Add a name, category, about text, location, and WhatsApp to
            continue.
          </p>
        ) : (
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <Check className="size-3.5 text-primary" />
            Ready to review
          </p>
        )}
      </CreateSectionCard>
    </div>
  );
}
