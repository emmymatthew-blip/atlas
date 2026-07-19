"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  ImagePlus,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import {
  CreateTypeStep,
  type CreateDiscoveryTypeValue,
} from "@/features/discovery/components/create-type-step";
import {
  AtlasLocationPicker,
  CategoryPicker,
  type AtlasLocationValue,
} from "@/features/create";
import {
  QuoteFormBuilder,
  createStarterQuoteFields,
  quoteFieldsToPayload,
  type QuoteFormFieldDraft,
} from "@/features/quotes/components";
import type { UploadedMedia } from "@/features/media/schemas";
import { MAX_MEDIA_ITEMS } from "@/features/media/schemas";
import { cn } from "@/lib/utils";
import { trackClientEvent } from "@/features/analytics";
import type { PricingTypeValue } from "@/features/discovery/schemas";

const PRICING_OPTIONS: Array<{
  value: PricingTypeValue;
  label: string;
  description: string;
  example: string;
}> = [
  {
    value: "FIXED_PRICE",
    label: "Fixed price",
    description: "One clear price for this service",
    example: "Logo Design — ₦150,000",
  },
  {
    value: "STARTING_FROM",
    label: "Starting from",
    description: "Show a floor price; final may vary",
    example: "Wedding Photography — from ₦300,000",
  },
  {
    value: "REQUEST_QUOTE",
    label: "Request a quote",
    description: "Customers request custom pricing",
    example: "Custom Interior Design",
  },
];

type Option = {
  id: string;
  name: string;
  ownerId?: string;
  whatsapp?: string | null;
  locationId?: string | null;
  placeType?: string | null;
  description?: string | null;
};
type LocationOption = {
  id: string;
  city: string;
  country: string;
  district: string | null;
};

type CreateWizardProps = {
  categories: Option[];
  locations: LocationOption[];
  places: Option[];
  businesses: Option[];
  currentUserId: string;
};

type DraftMedia = UploadedMedia & {
  localId: string;
  previewUrl: string;
  uploading?: boolean;
  error?: string;
};

export function CreateDiscoveryWizard({
  categories,
  locations,
  places,
  businesses,
  currentUserId,
}: CreateWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [type, setType] = useState<CreateDiscoveryTypeValue | "">("");
  const [media, setMedia] = useState<DraftMedia[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categoryLabel, setCategoryLabel] = useState("");
  const [geo, setGeo] = useState<AtlasLocationValue | null>(null);
  const locationId = geo?.locationId ?? "";
  const placeId = geo?.placeId ?? "";
  const [businessId, setBusinessId] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [price, setPrice] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [pricingType, setPricingType] = useState<PricingTypeValue | "">("");
  const [quoteFormFields, setQuoteFormFields] = useState<QuoteFormFieldDraft[]>(
    [],
  );
  const [expiresAt, setExpiresAt] = useState("");
  const [publishing, setPublishing] = useState(false);

  const isService = type === "SERVICE";
  const quoteEnabled = pricingType === "REQUEST_QUOTE";
  const needsQuoteForm = isService && quoteEnabled;
  const totalSteps = isService ? (needsQuoteForm ? 7 : 6) : 4;

  const ownedBusinesses = useMemo(
    () => businesses.filter((b) => b.ownerId === currentUserId),
    [businesses, currentUserId],
  );

  const selectedCategory =
    categories.find((c) => c.id === categoryId) ??
    (categoryId && categoryLabel
      ? { id: categoryId, name: categoryLabel }
      : undefined);
  const selectedBusiness = ownedBusinesses.find((b) => b.id === businessId);

  const previewStep = needsQuoteForm ? 6 : 5;
  const publishStep = needsQuoteForm ? 7 : 6;

  async function uploadFiles(fileList: FileList | null) {
    if (!fileList?.length) return;

    const remaining = MAX_MEDIA_ITEMS - media.length;
    const files = Array.from(fileList).slice(0, remaining);

    for (const [index, file] of files.entries()) {
      const localId = crypto.randomUUID();
      const previewUrl = URL.createObjectURL(file);
      const sortOrder = media.length + index;

      setMedia((prev) => [
        ...prev,
        {
          localId,
          previewUrl,
          url: "",
          type: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
          sortOrder,
          uploading: true,
        },
      ]);

      try {
        const form = new FormData();
        form.append("file", file);
        form.append("bucket", "discoveries");
        form.append("sortOrder", String(sortOrder));
        const response = await fetch("/api/v1/media/upload", {
          method: "POST",
          body: form,
        });
        const payload = await response.json();
        if (!response.ok || !payload.success) {
          throw new Error(payload?.error?.message ?? "Upload failed");
        }
        setMedia((prev) =>
          prev.map((item) =>
            item.localId === localId
              ? {
                  ...item,
                  ...payload.data,
                  localId,
                  previewUrl,
                  uploading: false,
                  error: undefined,
                }
              : item,
          ),
        );
      } catch (error) {
        setMedia((prev) =>
          prev.map((item) =>
            item.localId === localId
              ? {
                  ...item,
                  uploading: false,
                  error:
                    error instanceof Error ? error.message : "Upload failed",
                }
              : item,
          ),
        );
      }
    }
  }

  function removeMedia(localId: string) {
    setMedia((prev) => {
      const target = prev.find((item) => item.localId === localId);
      if (target?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.localId !== localId);
    });
  }

  function moveMedia(localId: string, direction: -1 | 1) {
    setMedia((prev) => {
      const index = prev.findIndex((item) => item.localId === localId);
      if (index < 0) return prev;
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy.map((entry, sortOrder) => ({ ...entry, sortOrder }));
    });
  }

  function selectPricing(value: PricingTypeValue) {
    setPricingType(value);
    trackClientEvent({
      event: "service_pricing_selected",
      properties: {
        pricing_type: value,
        discovery_type: "SERVICE",
        source: "create_wizard",
      },
    });
    if (value === "REQUEST_QUOTE" && quoteFormFields.length === 0) {
      setQuoteFormFields(createStarterQuoteFields());
    }
  }

  function canContinue() {
    if (step === 1) return Boolean(type);
    if (step === 2) {
      return (
        media.length > 0 &&
        media.every((item) => !item.uploading && item.url && !item.error)
      );
    }
    if (isService) {
      if (step === 3) {
        const words = title.trim().split(/\s+/).filter(Boolean);
        return (
          title.trim().length >= 12 &&
          words.length >= 2 &&
          description.trim().length >= 10 &&
          Boolean(categoryId)
        );
      }
      if (step === 4) {
        if (!pricingType) return false;
        if (pricingType === "FIXED_PRICE") {
          return price !== "" && Number(price) >= 0;
        }
        if (pricingType === "STARTING_FROM") {
          return startingPrice !== "" && Number(startingPrice) >= 0;
        }
        return pricingType === "REQUEST_QUOTE";
      }
      if (needsQuoteForm && step === 5) {
        return quoteFieldsToPayload(quoteFormFields).length >= 1;
      }
      return true;
    }
    if (step === 3) {
      return title.trim().length >= 3;
    }
    return true;
  }

  async function publish() {
    setPublishing(true);
    try {
      const body: Record<string, unknown> = {
        type,
        title,
        description: description || null,
        categoryId: categoryId || null,
        locationId: locationId || null,
        placeId: placeId || null,
        businessId: businessId || null,
        whatsapp: whatsapp || null,
        currency: "NGN",
        status: "PUBLISHED",
        visibility: "PUBLIC",
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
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
      };

      if (isService) {
        body.pricingType = pricingType || null;
        body.quoteEnabled = quoteEnabled;
        body.price =
          pricingType === "FIXED_PRICE" && price !== ""
            ? Number(price)
            : null;
        body.startingPrice =
          pricingType === "STARTING_FROM" && startingPrice !== ""
            ? Number(startingPrice)
            : null;
        body.quoteFormQuestions = quoteEnabled
          ? quoteFieldsToPayload(quoteFormFields)
          : [];
      } else {
        body.price = price ? Number(price) : null;
        body.pricingType = null;
        body.quoteEnabled = false;
        body.startingPrice = null;
        body.quoteFormQuestions = [];
      }

      const response = await fetch("/api/v1/discoveries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Publish failed");
      }

      toast.success(isService ? "Service published" : "Discovery published");
      router.push(`/discoveries/${payload.data.id}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publish failed");
    } finally {
      setPublishing(false);
    }
  }

  function goNext() {
    if (!canContinue()) return;
    setStep((value) => Math.min(totalSteps, value + 1));
  }

  function goBack() {
    setStep((value) => Math.max(1, value - 1));
  }

  function onSelectType(nextType: CreateDiscoveryTypeValue) {
    setType(nextType);
    setStep(1);
    if (nextType !== "SERVICE") {
      setPricingType("");
      setStartingPrice("");
    }
  }

  const progressTitle =
    step === 1
      ? "Choose Discovery Type"
      : isService
        ? "New service"
        : "New discovery";

  const previewTitleFallback =
    type === "GUIDE"
      ? "Your guide title"
      : type === "RECOMMENDATION"
        ? "Your recommendation"
        : type === "LIST"
          ? "Your list title"
          : type === "LOCAL_TIP"
            ? "Your local tip"
            : type === "BUSINESS"
              ? "Your business update"
              : type === "POST"
                ? "Your post title"
                : type === "SERVICE"
                  ? "Your service title"
                  : "Your discovery title";

  const previewCard = {
    id: "preview",
    type: type || "POST",
    title: title || previewTitleFallback,
    description: description || null,
    whatsapp: whatsapp || null,
    price:
      pricingType === "FIXED_PRICE"
        ? price || null
        : pricingType === "STARTING_FROM"
          ? startingPrice || null
          : null,
    startingPrice:
      pricingType === "STARTING_FROM" ? startingPrice || null : null,
    pricingType: pricingType || null,
    quoteEnabled,
    currency: "NGN",
    media: media
      .filter(
        (item): item is typeof item & { type: "IMAGE" | "VIDEO" } =>
          Boolean(item.url || item.previewUrl) &&
          (item.type === "IMAGE" || item.type === "VIDEO"),
      )
      .map((item) => ({
        id: item.localId,
        url: item.url || item.previewUrl,
        thumbnailUrl: item.thumbnailUrl ?? item.previewUrl,
        type: item.type,
      })),
    category: selectedCategory
      ? { name: selectedCategory.name, slug: selectedCategory.name }
      : null,
    location: geo
      ? {
          city: geo.label,
          country: geo.formattedAddress ?? "",
        }
      : null,
    place: geo?.placeId ? { name: geo.label } : null,
    business: selectedBusiness
      ? {
          id: selectedBusiness.id,
          name: selectedBusiness.name,
          whatsapp: selectedBusiness.whatsapp,
        }
      : null,
  };

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-xl space-y-5 pb-[calc(var(--mobile-nav-height)+5.5rem)] md:pb-8">
      <div>
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Create
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {progressTitle}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Step {step} of {totalSteps}
        </p>
      </div>

      <div
        className="flex gap-2"
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-label={`Step ${step} of ${totalSteps}`}
      >
        {Array.from({ length: totalSteps }, (_, index) => index + 1).map(
          (value) => (
            <div
              key={value}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                value <= step ? "bg-primary" : "bg-muted",
              )}
            />
          ),
        )}
      </div>

      {step === 1 ? (
        <CreateTypeStep selectedType={type} onSelectType={onSelectType} />
      ) : null}

      {step === 2 ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {isService ? "Work examples" : "Upload media"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isService ? (
              <p className="text-sm text-muted-foreground">
                Show photos or video of your work — weddings, designs,
                finished projects — so customers know what you deliver.
              </p>
            ) : null}
            <label className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center">
              <ImagePlus className="size-6 text-muted-foreground" />
              <span className="text-sm font-medium">
                {isService
                  ? "Add work examples"
                  : "Add photos or a video"}
              </span>
              <span className="text-xs text-muted-foreground">
                Up to {MAX_MEDIA_ITEMS} files · images ≤ 10MB · videos ≤ 50MB
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
                multiple
                className="hidden"
                onChange={(event) => {
                  void uploadFiles(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>

            <div className="space-y-2">
              {media.map((item) => (
                <div
                  key={item.localId}
                  className="flex items-center gap-3 rounded-xl border border-border/70 p-2"
                >
                  <div className="relative size-16 overflow-hidden rounded-lg bg-muted">
                    {item.type === "VIDEO" ? (
                      <video
                        src={item.previewUrl}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.previewUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                    {item.uploading ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <Loader2 className="size-4 animate-spin text-white" />
                      </div>
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{item.type}</Badge>
                      {item.error ? (
                        <span className="text-xs text-destructive">
                          {item.error}
                        </span>
                      ) : item.uploading ? (
                        <span className="text-xs text-muted-foreground">
                          Uploading…
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Ready
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => moveMedia(item.localId, -1)}
                      aria-label="Move up"
                    >
                      <GripVertical className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => moveMedia(item.localId, 1)}
                      aria-label="Move down"
                    >
                      <ArrowRight className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => removeMedia(item.localId)}
                      aria-label="Remove"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 3 && !isService ? (
        <Card>
          <CardHeader>
            <CardTitle>Discovery details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What should people discover?"
                className="min-h-11"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                placeholder="Add context, offer details, or timing."
              />
            </div>
            <div className="space-y-2">
              <CategoryPicker
                discoveryType={type || "POST"}
                title={title}
                description={description}
                value={categoryId}
                onChange={(id, category) => {
                  setCategoryId(id);
                  setCategoryLabel(category?.name ?? "");
                }}
                optional
              />
            </div>
            <div className="space-y-4">
              <AtlasLocationPicker
                value={geo}
                onChange={setGeo}
                optional
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="business">Business (optional)</Label>
                <select
                  id="business"
                  value={businessId}
                  onChange={(e) => {
                    setBusinessId(e.target.value);
                    const selected = ownedBusinesses.find(
                      (b) => b.id === e.target.value,
                    );
                    if (selected?.whatsapp) setWhatsapp(selected.whatsapp);
                  }}
                  className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
                >
                  <option value="">Personal discovery</option>
                  {ownedBusinesses.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp (optional)</Label>
                <Input
                  id="whatsapp"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+234..."
                  className="min-h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price (optional)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                  className="min-h-11"
                />
              </div>
              {type === "DEAL" ? (
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="expiresAt">Expiry date</Label>
                  <Input
                    id="expiresAt"
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="min-h-11"
                  />
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 3 && isService ? (
        <Card>
          <CardHeader>
            <CardTitle>Service details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="service-title">Service title</Label>
              <Input
                id="service-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Wedding photography for Abuja events"
                className="min-h-11"
                required
              />
              <p className="text-xs text-muted-foreground">
                Use a clear, descriptive title — not a single word like “Phone”.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="service-description">Service description</Label>
              <textarea
                id="service-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="min-h-[120px] w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                placeholder="What you offer, what’s included, and who it’s for."
              />
            </div>
            <div className="space-y-2">
              <CategoryPicker
                label="Service category"
                discoveryType="SERVICE"
                title={title}
                description={description}
                value={categoryId}
                onChange={(id, category) => {
                  setCategoryId(id);
                  setCategoryLabel(category?.name ?? "");
                }}
              />
            </div>
            <div className="space-y-4">
              <AtlasLocationPicker value={geo} onChange={setGeo} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="service-business">Business (recommended)</Label>
              <select
                id="service-business"
                value={businessId}
                onChange={(e) => {
                  setBusinessId(e.target.value);
                  const selected = ownedBusinesses.find(
                    (b) => b.id === e.target.value,
                  );
                  if (selected?.whatsapp) setWhatsapp(selected.whatsapp);
                }}
                className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
              >
                <option value="">Personal listing</option>
                {ownedBusinesses.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">
                Link a business so customers can request quotes from you.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="service-whatsapp">WhatsApp contact</Label>
              <Input
                id="service-whatsapp"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+234..."
                className="min-h-11"
              />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 4 && isService ? (
        <Card>
          <CardHeader>
            <CardTitle>Pricing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3">
              {PRICING_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => selectPricing(option.value)}
                  className={cn(
                    "min-h-11 rounded-2xl border px-4 py-3 text-left transition-colors",
                    pricingType === option.value
                      ? "border-primary bg-primary/10"
                      : "border-border/70 hover:border-border",
                  )}
                >
                  <p className="font-medium">{option.label}</p>
                  <p className="text-sm text-muted-foreground">
                    {option.description}
                  </p>
                  <p className="mt-1 text-caption text-muted-foreground">
                    {option.example}
                  </p>
                </button>
              ))}
            </div>

            {pricingType === "FIXED_PRICE" ? (
              <div className="space-y-2">
                <Label htmlFor="fixed-price">Price (NGN)</Label>
                <Input
                  id="fixed-price"
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="150000"
                  className="min-h-11"
                />
              </div>
            ) : null}

            {pricingType === "STARTING_FROM" ? (
              <div className="space-y-2">
                <Label htmlFor="starting-price">Starting price (NGN)</Label>
                <Input
                  id="starting-price"
                  type="number"
                  min="0"
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  placeholder="300000"
                  className="min-h-11"
                />
              </div>
            ) : null}

            {pricingType === "REQUEST_QUOTE" ? (
              <div className="rounded-2xl border border-border/70 bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                Next you’ll design the questions customers answer when
                requesting a quote. You’ll receive requests in your Quotes
                inbox.
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {needsQuoteForm && step === 5 ? (
        <QuoteFormBuilder
          fields={quoteFormFields}
          onChange={setQuoteFormFields}
        />
      ) : null}

      {isService && step === previewStep ? (
        <div className="space-y-3">
          <div>
            <h2 className="font-display text-lg font-semibold">Preview</h2>
            <p className="text-sm text-muted-foreground">
              How customers will see your service in Atlas.
            </p>
          </div>
          <DiscoveryCardFrame size="preview" discovery={previewCard} />
          {needsQuoteForm ? (
            <p className="text-sm text-muted-foreground">
              Quote form: {quoteFieldsToPayload(quoteFormFields).length}{" "}
              question
              {quoteFieldsToPayload(quoteFormFields).length === 1 ? "" : "s"}
            </p>
          ) : null}
        </div>
      ) : null}

      {(step === 4 && !isService) || (isService && step === publishStep) ? (
        <Card>
          <CardHeader>
            <CardTitle>Publish</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="text-muted-foreground">Type:</span> {type}
            </p>
            <p>
              <span className="text-muted-foreground">Title:</span> {title}
            </p>
            <p>
              <span className="text-muted-foreground">Media:</span>{" "}
              {media.length} file(s)
            </p>
            {isService && pricingType ? (
              <p>
                <span className="text-muted-foreground">Pricing:</span>{" "}
                {pricingType.replaceAll("_", " ")}
                {quoteEnabled ? " · quotes enabled" : ""}
              </p>
            ) : null}
            <p className="text-muted-foreground">
              Publishing creates the Discovery and Media records so this can
              appear in the Atlas feed.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/95 px-4 py-3 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div
          className="atlas-optical-center mx-auto flex max-w-xl items-center justify-between gap-3"
          style={{
            paddingBottom:
              "max(0.25rem, env(safe-area-inset-bottom))",
          }}
        >
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={step === 1 || publishing}
            onClick={goBack}
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
          {step < totalSteps ? (
            <Button
              type="button"
              className="min-h-11"
              disabled={!canContinue()}
              onClick={goNext}
            >
              Continue
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              className="min-h-11"
              disabled={publishing}
              onClick={() => void publish()}
            >
              {publishing ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Publishing…
                </>
              ) : isService ? (
                "Publish service"
              ) : (
                "Publish discovery"
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
