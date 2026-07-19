"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  Loader2,
  MessageSquareQuote,
  BadgeDollarSign,
  CircleDollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import type { PricingTypeValue } from "@/features/discovery/schemas";
import {
  AtlasLocationPicker,
  CategoryPicker,
  CreateContactFields,
  CreateSectionCard,
  ListingPhotoUploader,
  type AtlasLocationValue,
  type CreateDraftMedia,
} from "@/features/create";
import {
  QuoteFormBuilder,
  createStarterQuoteFields,
  quoteFieldsToPayload,
  type QuoteFormFieldDraft,
} from "@/features/quotes/components";
import { formatPrice, formatServicePricing } from "@/lib/format";
import { cn } from "@/lib/utils";
import { trackClientEvent } from "@/features/analytics";

type Option = {
  id: string;
  name: string;
  ownerId?: string;
  whatsapp?: string | null;
};

type Phase = "edit" | "review";

const PRICING_OPTIONS: Array<{
  value: PricingTypeValue;
  label: string;
  description: string;
  example: string;
  icon: typeof BadgeDollarSign;
}> = [
  {
    value: "FIXED_PRICE",
    label: "Fixed price",
    description: "One clear price for this service",
    example: "Logo Design — ₦150,000",
    icon: BadgeDollarSign,
  },
  {
    value: "STARTING_FROM",
    label: "Starting from",
    description: "Show a floor price; final may vary",
    example: "Wedding Photography — from ₦300,000",
    icon: CircleDollarSign,
  },
  {
    value: "REQUEST_QUOTE",
    label: "Request a quote",
    description: "Customers request custom pricing",
    example: "Custom Interior Design",
    icon: MessageSquareQuote,
  },
];

export function CreateServiceWizard() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("edit");
  const [categories, setCategories] = useState<Option[]>([]);
  const [businesses, setBusinesses] = useState<Option[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [media, setMedia] = useState<CreateDraftMedia[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [geo, setGeo] = useState<AtlasLocationValue | null>(null);
  const [businessId, setBusinessId] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [showWhatsApp, setShowWhatsApp] = useState(true);
  const [price, setPrice] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [pricingType, setPricingType] = useState<PricingTypeValue | "">("");
  const [quoteFormFields, setQuoteFormFields] = useState<QuoteFormFieldDraft[]>(
    [],
  );
  const [publishing, setPublishing] = useState(false);

  const ownedBusinesses = useMemo(
    () => businesses.filter((b) => b.ownerId === currentUserId),
    [businesses, currentUserId],
  );
  const locationId = geo?.locationId ?? "";
  const selectedBusiness = ownedBusinesses.find((item) => item.id === businessId);
  const quoteEnabled = pricingType === "REQUEST_QUOTE";
  const mediaReady =
    media.length > 0 && media.every((item) => !item.uploading && item.url);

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
  }, [businessId, selectedBusiness, whatsapp]);

  function selectPricing(value: PricingTypeValue) {
    setPricingType(value);
    trackClientEvent({
      event: "service_pricing_selected",
      properties: {
        pricing_type: value,
        discovery_type: "SERVICE",
        source: "create_service_wizard",
      },
    });
    if (value === "REQUEST_QUOTE" && quoteFormFields.length === 0) {
      setQuoteFormFields(createStarterQuoteFields());
    }
  }

  const titleOk = (() => {
    const words = title.trim().split(/\s+/).filter(Boolean);
    return title.trim().length >= 12 && words.length >= 2;
  })();

  const pricingOk =
    Boolean(pricingType) &&
    (pricingType === "FIXED_PRICE"
      ? price !== "" && Number(price) >= 0
      : pricingType === "STARTING_FROM"
        ? startingPrice !== "" && Number(startingPrice) >= 0
        : quoteFieldsToPayload(quoteFormFields).length >= 1);

  const canReview =
    mediaReady &&
    titleOk &&
    description.trim().length >= 10 &&
    Boolean(categoryId) &&
    Boolean(locationId) &&
    whatsapp.trim().length >= 7 &&
    showWhatsApp &&
    pricingOk;

  const previewCard = useMemo(
    () => ({
      id: "service-preview",
      type: "SERVICE",
      title: title.trim() || "Your service title",
      description: description.trim() || null,
      whatsapp: showWhatsApp ? whatsapp.trim() || null : null,
      price: pricingType === "FIXED_PRICE" ? price || null : null,
      startingPrice:
        pricingType === "STARTING_FROM" ? startingPrice || null : null,
      currency: "NGN",
      pricingType: pricingType || null,
      quoteEnabled,
      media: media.map((item) => ({
        id: item.localId,
        url: item.url || item.previewUrl,
        thumbnailUrl: item.thumbnailUrl ?? item.previewUrl,
        type: "IMAGE" as const,
      })),
      category: categories.find((c) => c.id === categoryId)
        ? {
            name: categories.find((c) => c.id === categoryId)!.name,
            slug: categories.find((c) => c.id === categoryId)!.name,
          }
        : null,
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
        : null,
    }),
    [
      title,
      description,
      showWhatsApp,
      whatsapp,
      pricingType,
      price,
      startingPrice,
      quoteEnabled,
      media,
      categories,
      categoryId,
      geo,
      selectedBusiness,
    ],
  );

  const pricingPreview = formatServicePricing({
    pricingType,
    quoteEnabled,
    price,
    startingPrice,
    currency: "NGN",
  });

  async function publish() {
    setPublishing(true);
    try {
      const response = await fetch("/api/v1/discoveries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "SERVICE",
          title: title.trim(),
          description: description.trim(),
          categoryId,
          locationId,
          placeId: geo?.placeId ?? null,
          businessId: businessId || null,
          whatsapp: whatsapp.trim(),
          currency: "NGN",
          status: "PUBLISHED",
          visibility: "PUBLIC",
          pricingType,
          quoteEnabled,
          price:
            pricingType === "FIXED_PRICE" && price !== ""
              ? Number(price)
              : null,
          startingPrice:
            pricingType === "STARTING_FROM" && startingPrice !== ""
              ? Number(startingPrice)
              : null,
          quoteFormQuestions: quoteEnabled
            ? quoteFieldsToPayload(quoteFormFields)
            : [],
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
        throw new Error(payload?.error?.message ?? "Could not publish service");
      }
      toast.success("Service published");
      router.push(`/discoveries/${payload.data.id}`);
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
            Create · Service
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Review before publish
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            This is how customers will discover your service on Atlas.
          </p>
        </div>

        <CreateSectionCard title="Live preview">
          <DiscoveryCardFrame size="preview" discovery={previewCard} />
          <div className="rounded-2xl border border-border/70 bg-muted/20 p-3 text-sm">
            <p className="font-medium">Service summary</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>{pricingPreview ?? "Pricing not set"}</li>
              {quoteEnabled ? (
                <li>
                  Quote form: {quoteFieldsToPayload(quoteFormFields).length}{" "}
                  question
                  {quoteFieldsToPayload(quoteFormFields).length === 1
                    ? ""
                    : "s"}
                </li>
              ) : null}
              {geo ? <li>{geo.label}</li> : null}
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
            Edit service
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
              "Publish service"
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
          Create · Service
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Offer a service
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Show your work, set pricing, and let customers reach you on WhatsApp
          or request a quote.
        </p>
      </div>

      <CreateSectionCard
        id="photos"
        title="Work examples"
        description="Photos of finished work help customers trust you. First image is the cover."
      >
        <ListingPhotoUploader
          media={media}
          setMedia={setMedia}
          hint={`Show weddings, designs, repairs — up to ${media.length || 8} photos. First is cover.`}
        />
      </CreateSectionCard>

      <CreateSectionCard
        id="basics"
        title="Basic information"
        description="A clear title and description help you get discovered."
      >
        <div className="space-y-2">
          <Label htmlFor="service-title">Service title</Label>
          <Input
            id="service-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Wedding photography for Abuja events"
            className="h-11 rounded-xl"
          />
          <p className="text-xs text-muted-foreground">
            At least 12 characters and 2 words — avoid single words like
            “Phone”.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="service-description">Description</Label>
          <textarea
            id="service-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder="What you offer, what’s included, and who it’s for…"
            className="w-full rounded-xl border border-input bg-transparent px-3 py-2.5 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <CategoryPicker
            discoveryType="SERVICE"
            title={title}
            description={description}
            value={categoryId}
            onChange={setCategoryId}
          />
        </div>
      </CreateSectionCard>

      <CreateSectionCard
        id="pricing"
        title="Pricing"
        description="Choose how customers see your price."
      >
        <div role="radiogroup" aria-label="Pricing type" className="grid gap-2.5">
          {PRICING_OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = pricingType === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => selectPricing(option.value)}
                className={cn(
                  "flex min-h-16 items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all",
                  selected
                    ? "border-primary bg-primary/[0.07] ring-1 ring-primary/25"
                    : "border-border/80 hover:border-primary/35 hover:bg-muted/40",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl",
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1 pr-6">
                  <span className="block text-sm font-semibold">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {option.description}
                  </span>
                  <span className="mt-1 block text-[11px] text-muted-foreground/80">
                    {option.example}
                  </span>
                </span>
                <span
                  className={cn(
                    "mt-1 flex size-5 items-center justify-center rounded-full border",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border",
                  )}
                >
                  {selected ? <Check className="size-3" /> : null}
                </span>
              </button>
            );
          })}
        </div>

        {pricingType === "FIXED_PRICE" ? (
          <div className="space-y-2">
            <Label htmlFor="fixed-price">Price (NGN)</Label>
            <Input
              id="fixed-price"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ""))}
              placeholder="150000"
              className="h-11 rounded-xl tabular-nums"
            />
            {price ? (
              <p className="text-xs font-medium">
                Shows as {formatPrice(price, "NGN")}
              </p>
            ) : null}
          </div>
        ) : null}

        {pricingType === "STARTING_FROM" ? (
          <div className="space-y-2">
            <Label htmlFor="starting-price">Starting price (NGN)</Label>
            <Input
              id="starting-price"
              inputMode="decimal"
              value={startingPrice}
              onChange={(e) =>
                setStartingPrice(e.target.value.replace(/[^\d.]/g, ""))
              }
              placeholder="300000"
              className="h-11 rounded-xl tabular-nums"
            />
            {startingPrice ? (
              <p className="text-xs font-medium">
                Shows as from {formatPrice(startingPrice, "NGN")}
              </p>
            ) : null}
          </div>
        ) : null}

        {pricingType === "REQUEST_QUOTE" ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Design the questions customers answer when requesting a quote.
              You’ll receive requests in your Quotes inbox.
            </p>
            <QuoteFormBuilder
              fields={quoteFormFields}
              onChange={setQuoteFormFields}
            />
          </div>
        ) : null}
      </CreateSectionCard>

      <CreateSectionCard
        id="location"
        title="Location"
        description="Where you typically deliver this service."
      >
        <AtlasLocationPicker value={geo} onChange={setGeo} />
      </CreateSectionCard>

      <CreateSectionCard
        id="contact"
        title="Contact"
        description="Link a business profile when you have one — recommended for quotes."
      >
        <CreateContactFields
          businesses={ownedBusinesses}
          businessId={businessId}
          onBusinessChange={setBusinessId}
          whatsapp={whatsapp}
          onWhatsappChange={setWhatsapp}
          showWhatsApp={showWhatsApp}
          onShowWhatsAppChange={setShowWhatsApp}
        />
      </CreateSectionCard>

      <CreateSectionCard
        id="publish"
        title="Publish"
        description="Review a live card preview before your service goes public."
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
          Review service
        </Button>
        {!canReview ? (
          <p className="text-center text-xs text-muted-foreground">
            Add work photos, a clear title, description, category, location,
            pricing, and WhatsApp to continue.
          </p>
        ) : null}
      </CreateSectionCard>
    </div>
  );
}
