"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  BadgeDollarSign,
  CircleDollarSign,
  MessageSquareQuote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PricingTypeValue } from "@/features/discovery/schemas";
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
  PricingSection,
  buildListingChecklist,
  mediaPayload,
  mediaReady as isMediaReady,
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
import {
  QuoteFormBuilder,
  createStarterQuoteFields,
  quoteFieldsToPayload,
  type QuoteFormFieldDraft,
} from "@/features/quotes/components";
import { formatServicePricing } from "@/lib/format";
import { trackClientEvent } from "@/features/analytics";

type ServiceDraft = CreateListingBaseDraft & {
  price: string;
  startingPrice: string;
  pricingType: PricingTypeValue | "";
  quoteFormFields: QuoteFormFieldDraft[];
};

const PRICING_OPTIONS = [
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
  const { categories, ownedBusinesses } = useCreateOptions();
  const wizard = useCreateWizard();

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

  const selectedBusiness = ownedBusinesses.find((item) => item.id === businessId);
  const locationId = geo?.locationId ?? "";
  const quoteEnabled = pricingType === "REQUEST_QUOTE";
  const mediaOk = isMediaReady(media);
  const titleOk = (() => {
    const words = title.trim().split(/\s+/).filter(Boolean);
    return title.trim().length >= 12 && words.length >= 2;
  })();
  const descriptionOk = description.trim().length >= 10;
  const pricingOk =
    Boolean(pricingType) &&
    (pricingType === "FIXED_PRICE"
      ? price !== "" && Number(price) >= 0
      : pricingType === "STARTING_FROM"
        ? startingPrice !== "" && Number(startingPrice) >= 0
        : quoteFieldsToPayload(quoteFormFields).length >= 1);
  const contactOk = whatsapp.trim().length >= 7 && showWhatsApp;
  const canReview =
    mediaOk &&
    titleOk &&
    descriptionOk &&
    Boolean(categoryId) &&
    Boolean(locationId) &&
    contactOk &&
    pricingOk;

  const completed = useMemo(() => {
    const ids: CreateSectionId[] = [];
    if (mediaOk) ids.push("media");
    if (titleOk && descriptionOk) ids.push("basics");
    if (categoryId) ids.push("category");
    if (locationId) ids.push("location");
    if (businessId) ids.push("business");
    if (pricingOk) ids.push("pricing");
    if (contactOk) ids.push("contact");
    if (canReview) ids.push("review");
    return ids;
  }, [
    mediaOk,
    titleOk,
    descriptionOk,
    categoryId,
    locationId,
    businessId,
    pricingOk,
    contactOk,
    canReview,
  ]);

  const syncCompleted = wizard.syncCompleted;
  useEffect(() => {
    syncCompleted(completed);
  }, [completed, syncCompleted]);

  const getDraft = useCallback(
    (): ServiceDraft => ({
      media: media.map(({ file: _file, ...rest }) => rest),
      title,
      description,
      categoryId,
      geo,
      businessId,
      whatsapp,
      showWhatsApp,
      price,
      startingPrice,
      pricingType,
      quoteFormFields,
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
      price,
      startingPrice,
      pricingType,
      quoteFormFields,
    ],
  );

  const applyDraft = useCallback((data: ServiceDraft) => {
    setMedia(data.media ?? []);
    setTitle(data.title ?? "");
    setDescription(data.description ?? "");
    setCategoryId(data.categoryId ?? "");
    setGeo(data.geo ?? null);
    setBusinessId(data.businessId ?? "");
    setWhatsapp(data.whatsapp ?? "");
    setShowWhatsApp(data.showWhatsApp ?? true);
    setPrice(data.price ?? "");
    setStartingPrice(data.startingPrice ?? "");
    setPricingType(data.pricingType ?? "");
    setQuoteFormFields(data.quoteFormFields ?? []);
  }, []);

  const draft = useCreateDraft<ServiceDraft>({
    contentType: "SERVICE",
    getData: getDraft,
    applyData: applyDraft,
    watchKey: JSON.stringify({
      title,
      description,
      categoryId,
      locationId,
      businessId,
      whatsapp,
      showWhatsApp,
      price,
      startingPrice,
      pricingType,
      media: media.map((m) => m.localId + (m.url ?? "")),
      quotes: quoteFormFields.length,
    }),
    disabled: wizard.phase === "success" || wizard.phase === "publishing",
  });

  useUnsavedChanges(
    wizard.phase === "edit" && (title.length > 0 || media.length > 0),
  );

  useEffect(() => {
    if (businessId && selectedBusiness?.whatsapp && !whatsapp) {
      setWhatsapp(selectedBusiness.whatsapp);
    }
  }, [businessId, selectedBusiness, whatsapp]);

  function selectPricing(value: string) {
    const next = value as PricingTypeValue;
    setPricingType(next);
    trackClientEvent({
      event: "service_pricing_selected",
      properties: {
        pricing_type: next,
        discovery_type: "SERVICE",
        source: "create_service_wizard",
      },
    });
    if (next === "REQUEST_QUOTE" && quoteFormFields.length === 0) {
      setQuoteFormFields(createStarterQuoteFields());
    }
  }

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

  const checklist = buildListingChecklist({
    mediaOk,
    titleOk,
    descriptionOk,
    categoryOk: Boolean(categoryId),
    locationOk: Boolean(locationId),
    contactOk,
    pricingOk,
    mediaCount: media.length,
  });

  const pricingPreview = formatServicePricing({
    pricingType,
    quoteEnabled,
    price,
    startingPrice,
    currency: "NGN",
  });

  async function publish() {
    try {
      await wizard.runPublish(async () => {
        const data = await publishJson<{ id: string }>("/api/v1/discoveries", {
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
          media: mediaPayload(media),
        });
        draft.clearDraft();
        toast.success("Service published");
        return data;
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publish failed");
    }
  }

  if (wizard.phase === "publishing") {
    return (
      <CreateLayout>
        <CreateHeader eyebrow="Create · Service" title="Publishing…" />
        <CreatePublishStages stage={wizard.publishStage} />
      </CreateLayout>
    );
  }

  if (wizard.phase === "success" && wizard.publishedId) {
    return (
      <CreateLayout>
        <CreateSuccess
          title="Your service is live"
          description="Neighbors can discover it in the feed, search, and your profile."
          viewHref={`/discoveries/${wizard.publishedId}`}
          createAnotherHref="/create/service"
        />
      </CreateLayout>
    );
  }

  if (wizard.phase === "review") {
    return (
      <CreateLayout>
        <CreateReview
          eyebrow="Create · Service"
          discovery={previewCard}
          checklist={checklist}
          onEdit={wizard.goEdit}
          onPublish={() => void publish()}
          publishing={wizard.publishing}
          canPublish={canReview}
          publishLabel="Publish service"
          editLabel="Edit service"
          summary={
            <>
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
            </>
          }
        />
      </CreateLayout>
    );
  }

  return (
    <CreateLayout>
      <CreateHeader
        eyebrow="Create · Service"
        title="Offer a service"
        description="Show your work, set pricing, and let customers reach you on WhatsApp or request a quote."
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
        <PricingSection
          options={PRICING_OPTIONS}
          value={pricingType}
          onChange={selectPricing}
          amountVisible={pricingType === "FIXED_PRICE"}
          amountValue={price}
          onAmountChange={setPrice}
          startingVisible={pricingType === "STARTING_FROM"}
          startingValue={startingPrice}
          onStartingChange={setStartingPrice}
        >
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
        </PricingSection>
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
        description="Review a live card preview before your service goes public."
      >
        <Button
          type="button"
          className="min-h-11 w-full"
          disabled={!canReview}
          onClick={wizard.goReview}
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
    </CreateLayout>
  );
}
