"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, Package, Percent, Sparkles, Tag } from "lucide-react";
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
import { cn } from "@/lib/utils";

const LISTING_KINDS = [
  {
    value: "NEW_PRODUCT",
    label: "New product",
    description: "Brand-new goods ready to sell.",
    condition: "NEW" as const,
    icon: Package,
  },
  {
    value: "USED_ITEM",
    label: "Used item",
    description: "Pre-owned finds in good condition.",
    condition: "USED" as const,
    icon: Tag,
  },
  {
    value: "DEAL",
    label: "Deal",
    description: "Limited-time price drop or offer.",
    condition: "NEW" as const,
    icon: Percent,
  },
  {
    value: "PROMOTION",
    label: "Promotion",
    description: "Campaign or seasonal promo listing.",
    condition: "NEW" as const,
    icon: Sparkles,
  },
] as const;

const CONDITIONS = [
  { value: "NEW", label: "New", description: "Unused, sealed or mint" },
  { value: "USED", label: "Used", description: "Pre-owned, honest wear" },
  {
    value: "REFURBISHED",
    label: "Refurbished",
    description: "Restored and ready",
  },
] as const;

type ProductDraft = CreateListingBaseDraft & {
  listingKind: (typeof LISTING_KINDS)[number]["value"];
  price: string;
  condition: (typeof CONDITIONS)[number]["value"];
  expiresAt: string;
};

type CreateProductWizardProps = {
  /** Prefill listing kind (e.g. from `/create/product?kind=DEAL`). */
  initialListingKind?: (typeof LISTING_KINDS)[number]["value"];
};

export function CreateProductWizard({
  initialListingKind = "NEW_PRODUCT",
}: CreateProductWizardProps) {
  const { categories, ownedBusinesses } = useCreateOptions();
  const wizard = useCreateWizard();

  const [listingKind, setListingKind] =
    useState<(typeof LISTING_KINDS)[number]["value"]>(initialListingKind);
  const [media, setMedia] = useState<CreateDraftMedia[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [geo, setGeo] = useState<AtlasLocationValue | null>(null);
  const [businessId, setBusinessId] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] =
    useState<(typeof CONDITIONS)[number]["value"]>("NEW");
  const [whatsapp, setWhatsapp] = useState("");
  const [showWhatsApp, setShowWhatsApp] = useState(true);
  const [expiresAt, setExpiresAt] = useState("");

  const selectedBusiness = ownedBusinesses.find((item) => item.id === businessId);
  const locationId = geo?.locationId ?? "";
  const needsExpiry = listingKind === "DEAL" || listingKind === "PROMOTION";
  const priceLabel =
    listingKind === "DEAL" || listingKind === "PROMOTION"
      ? "Deal price"
      : "Selling price";
  const formattedPrice = formatPrice(price, "NGN");
  const mediaOk = isMediaReady(media);
  const titleOk = title.trim().length >= 3;
  const descriptionOk = description.trim().length >= 10;
  const pricingOk = price !== "" && Number(price) >= 0;
  const contactOk = whatsapp.trim().length >= 7 && showWhatsApp;
  const expiryOk = !needsExpiry || Boolean(expiresAt);
  const canReview =
    mediaOk &&
    titleOk &&
    descriptionOk &&
    Boolean(categoryId) &&
    Boolean(locationId) &&
    pricingOk &&
    contactOk &&
    expiryOk;

  const completed = useMemo(() => {
    const ids: CreateSectionId[] = [];
    if (mediaOk) ids.push("media");
    if (titleOk && descriptionOk) ids.push("basics");
    if (categoryId) ids.push("category");
    if (locationId) ids.push("location");
    if (businessId) ids.push("business");
    if (pricingOk) ids.push("pricing");
    if (contactOk && expiryOk) ids.push("contact");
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
    expiryOk,
    canReview,
  ]);

  const syncCompleted = wizard.syncCompleted;
  useEffect(() => {
    syncCompleted(completed);
  }, [completed, syncCompleted]);

  useEffect(() => {
    const kind = LISTING_KINDS.find((item) => item.value === listingKind);
    if (kind) setCondition(kind.condition);
  }, [listingKind]);

  useEffect(() => {
    if (businessId && selectedBusiness?.whatsapp && !whatsapp) {
      setWhatsapp(selectedBusiness.whatsapp);
    }
  }, [businessId, selectedBusiness, whatsapp]);

  const getDraft = useCallback(
    (): ProductDraft => ({
      media: media.map(({ file: _file, ...rest }) => rest),
      title,
      description,
      categoryId,
      geo,
      businessId,
      whatsapp,
      showWhatsApp,
      listingKind,
      price,
      condition,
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
      listingKind,
      price,
      condition,
      expiresAt,
    ],
  );

  const applyDraft = useCallback((data: ProductDraft) => {
    setMedia(data.media ?? []);
    setTitle(data.title ?? "");
    setDescription(data.description ?? "");
    setCategoryId(data.categoryId ?? "");
    setGeo(data.geo ?? null);
    setBusinessId(data.businessId ?? "");
    setWhatsapp(data.whatsapp ?? "");
    setShowWhatsApp(data.showWhatsApp ?? true);
    setListingKind(data.listingKind ?? initialListingKind);
    setPrice(data.price ?? "");
    setCondition(data.condition ?? "NEW");
    setExpiresAt(data.expiresAt ?? "");
  }, [initialListingKind]);

  const draft = useCreateDraft<ProductDraft>({
    contentType: "PRODUCT",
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
      listingKind,
      price,
      condition,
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
      id: "product-preview",
      type:
        listingKind === "DEAL" || listingKind === "PROMOTION"
          ? "DEAL"
          : "PRODUCT",
      title: title.trim() || "Your product title",
      description: description.trim() || null,
      whatsapp: showWhatsApp ? whatsapp.trim() || null : null,
      price: price || null,
      currency: "NGN",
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
      listingKind,
      title,
      description,
      showWhatsApp,
      whatsapp,
      price,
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

  const createAnotherHref =
    listingKind === "DEAL" || listingKind === "PROMOTION"
      ? `/create/product?kind=${listingKind}`
      : "/create/product";

  async function publish() {
    try {
      await wizard.runPublish(async () => {
        const data = await publishJson<{ id: string }>("/api/v1/products", {
          listingKind,
          title: title.trim(),
          description: description.trim(),
          categoryId,
          locationId,
          placeId: geo?.placeId ?? null,
          businessId: businessId || null,
          price: Number(price),
          currency: "NGN",
          condition,
          availability: "AVAILABLE",
          whatsapp: whatsapp.trim(),
          expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
          media: mediaPayload(media),
        });
        draft.clearDraft();
        toast.success("Product published");
        return data;
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publish failed");
    }
  }

  if (wizard.phase === "publishing") {
    return (
      <CreateLayout>
        <CreateHeader eyebrow="Create · Product" title="Publishing…" />
        <CreatePublishStages stage={wizard.publishStage} />
      </CreateLayout>
    );
  }

  if (wizard.phase === "success" && wizard.publishedId) {
    return (
      <CreateLayout>
        <CreateSuccess
          title="Your listing is live"
          description="Shoppers nearby can discover it in the feed, search, and marketplace."
          viewHref={`/product/${wizard.publishedId}`}
          createAnotherHref={createAnotherHref}
        />
      </CreateLayout>
    );
  }

  if (wizard.phase === "review") {
    return (
      <CreateLayout>
        <CreateReview
          eyebrow="Create · Product"
          discovery={previewCard}
          checklist={checklist}
          onEdit={wizard.goEdit}
          onPublish={() => void publish()}
          publishing={wizard.publishing}
          canPublish={canReview}
          publishLabel="Publish product"
          editLabel="Edit listing"
          summary={
            <>
              <p className="font-medium">Listing summary</p>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                <li>
                  {LISTING_KINDS.find((k) => k.value === listingKind)?.label}
                  {" · "}
                  {CONDITIONS.find((c) => c.value === condition)?.label}
                </li>
                <li>
                  {priceLabel}: {formattedPrice ?? "—"}
                </li>
                {needsExpiry && expiresAt ? (
                  <li>Expires {new Date(expiresAt).toLocaleString()}</li>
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
        eyebrow="Create · Product"
        title={
          listingKind === "DEAL" || listingKind === "PROMOTION"
            ? "Create a deal"
            : "List a product"
        }
        description={
          listingKind === "DEAL" || listingKind === "PROMOTION"
            ? "Limited-time offers with clear pricing, photos, and WhatsApp contact."
            : "A premium marketplace listing — photos, pricing, and WhatsApp contact."
        }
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
        title="Photos"
        description="Clear photos sell faster. The first image is your cover."
      >
        <ListingPhotoUploader media={media} setMedia={setMedia} />
      </CreateSectionCard>

      <CreateSectionCard
        id="basics"
        title="Basic information"
        description="Help buyers understand what you’re offering."
      >
        <div className="space-y-2">
          <Label>Listing type</Label>
          <div role="radiogroup" aria-label="Listing type" className="grid gap-2.5">
            {LISTING_KINDS.map((kind) => {
              const Icon = kind.icon;
              const selected = listingKind === kind.value;
              return (
                <button
                  key={kind.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setListingKind(kind.value)}
                  className={cn(
                    "flex min-h-16 items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    selected
                      ? "border-primary bg-primary/[0.07] shadow-sm ring-1 ring-primary/25"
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
                      {kind.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {kind.description}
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
        </div>

        <div className="space-y-2">
          <Label htmlFor="product-title">Title</Label>
          <Input
            id="product-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. iPhone 13 — lightly used"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="product-description">Description</Label>
          <textarea
            id="product-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder="Condition, what’s included, why it’s a good buy…"
            className="w-full rounded-xl border border-input bg-transparent px-3 py-2.5 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <CategoryPicker
            discoveryType="PRODUCT"
            title={title}
            description={description}
            value={categoryId}
            onChange={setCategoryId}
          />
        </div>
      </CreateSectionCard>

      <CreateSectionCard
        id="pricing"
        title="Pricing & condition"
        description="Clear price and condition build trust."
      >
        <div className="space-y-2">
          <Label>Condition</Label>
          <div
            role="tablist"
            aria-label="Condition"
            className="grid grid-cols-3 gap-1 rounded-2xl border border-border/80 bg-muted/30 p-1"
          >
            {CONDITIONS.map((item) => {
              const selected = condition === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCondition(item.value)}
                  className={cn(
                    "min-h-11 rounded-xl px-1.5 text-center text-sm font-medium transition-colors",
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
        <div className="space-y-2">
          <Label htmlFor="product-price">{priceLabel} (NGN)</Label>
          <Input
            id="product-price"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ""))}
            placeholder="0"
            className="h-11 rounded-xl tabular-nums"
          />
          {formattedPrice ? (
            <p className="text-xs font-medium text-foreground">
              Shows as {formattedPrice}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Enter the amount buyers will see.
            </p>
          )}
        </div>
      </CreateSectionCard>

      <CreateSectionCard
        id="location"
        title="Location"
        description="Where the item is available for pickup or viewing."
      >
        <AtlasLocationPicker value={geo} onChange={setGeo} />
      </CreateSectionCard>

      <CreateSectionCard id="contact" title="Contact">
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
          expiresLabel={
            needsExpiry ? "Deal / promo expiry" : "Listing expiry (optional)"
          }
          expiresRequired={needsExpiry}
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
        description="Review a live card preview before going public."
      >
        <Button
          type="button"
          className="min-h-11 w-full"
          disabled={!canReview}
          onClick={wizard.goReview}
        >
          Review listing
        </Button>
        {!canReview ? (
          <p className="text-center text-xs text-muted-foreground">
            Add photos, title, description, category, location, price
            {needsExpiry ? ", expiry," : ""} and WhatsApp to continue.
          </p>
        ) : null}
      </CreateSectionCard>
    </CreateLayout>
  );
}
