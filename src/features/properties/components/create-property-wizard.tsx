"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Building2,
  Check,
  Eye,
  EyeOff,
  Mail,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AtlasLocationPicker,
  CategoryPicker,
  CreateDraftBanner,
  CreateHeader,
  CreateLayout,
  CreatePreviewCard,
  CreateProgress,
  CreatePublishStages,
  CreateReview,
  CreateSectionCard,
  CreateSuccess,
  buildListingChecklist,
  mediaReady as isMediaReady,
  publishJson,
  sectionLabel,
  useCreateDraft,
  useCreateOptions,
  useCreateWizard,
  useUnsavedChanges,
  type AtlasLocationValue,
  type CreateListingBaseDraft,
  type CreateSectionId,
} from "@/features/create";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AmenitiesPicker } from "./create-property/amenities-picker";
import {
  LISTING_TYPES,
  PROPERTY_TYPES,
  priceHintForListing,
  priceLabelForListing,
  type ListingTypeValue,
  type PropertyTypeValue,
} from "./create-property/constants";
import { NumberStepper } from "./create-property/number-stepper";
import {
  PropertyPhotoUploader,
  type PropertyDraftMedia,
} from "./create-property/property-photo-uploader";

type PropertyDraft = CreateListingBaseDraft & {
  propertyType: PropertyTypeValue;
  listingType: ListingTypeValue;
  price: string;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  expiresAt: string;
};

function propertyMediaPayload(media: PropertyDraftMedia[]) {
  return media.map((item, index) => ({
    url: item.url,
    thumbnailUrl: item.thumbnailUrl ?? null,
    type: item.type,
    width: item.width ?? null,
    height: item.height ?? null,
    sizeBytes: item.sizeBytes ?? null,
    mimeType: item.mimeType ?? null,
    sortOrder: index,
  }));
}

export function CreatePropertyWizard() {
  const { ownedBusinesses } = useCreateOptions();
  const wizard = useCreateWizard();

  const [media, setMedia] = useState<PropertyDraftMedia[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [propertyType, setPropertyType] =
    useState<PropertyTypeValue>("APARTMENT");
  const [listingType, setListingType] =
    useState<ListingTypeValue>("FOR_RENT");
  const [price, setPrice] = useState("");
  const [bedrooms, setBedrooms] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [geo, setGeo] = useState<AtlasLocationValue | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [businessId, setBusinessId] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [showWhatsApp, setShowWhatsApp] = useState(true);
  const [expiresAt, setExpiresAt] = useState("");

  const selectedBusiness = ownedBusinesses.find((item) => item.id === businessId);
  const locationId = geo?.locationId ?? "";
  const showRooms = propertyType !== "LAND";
  const priceLabel = priceLabelForListing(listingType);
  const formattedPrice = formatPrice(price, "NGN");
  const mediaOk = isMediaReady(media);
  const titleOk = title.trim().length >= 3;
  const descriptionOk = description.trim().length >= 10;
  const pricingOk = price !== "" && Number(price) >= 0;
  const contactOk = whatsapp.trim().length >= 7 && showWhatsApp;
  const canReview =
    mediaOk &&
    titleOk &&
    descriptionOk &&
    Boolean(locationId) &&
    pricingOk &&
    contactOk;

  const completed = useMemo(() => {
    const ids: CreateSectionId[] = [];
    if (mediaOk) ids.push("media");
    if (titleOk && descriptionOk) ids.push("basics");
    if (categoryId) ids.push("category");
    if (locationId) ids.push("location");
    if (businessId) ids.push("business");
    if (pricingOk) ids.push("pricing");
    if (showRooms) ids.push("details");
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
    showRooms,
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
  }, [businessId, selectedBusiness, whatsapp]);

  const getDraft = useCallback(
    (): PropertyDraft => ({
      media: media.map(({ file: _file, ...rest }) => rest),
      title,
      description,
      categoryId,
      geo,
      businessId,
      whatsapp,
      showWhatsApp,
      propertyType,
      listingType,
      price,
      bedrooms,
      bathrooms,
      amenities,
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
      propertyType,
      listingType,
      price,
      bedrooms,
      bathrooms,
      amenities,
      expiresAt,
    ],
  );

  const applyDraft = useCallback((data: PropertyDraft) => {
    setMedia(data.media ?? []);
    setTitle(data.title ?? "");
    setDescription(data.description ?? "");
    setCategoryId(data.categoryId ?? "");
    setGeo(data.geo ?? null);
    setBusinessId(data.businessId ?? "");
    setWhatsapp(data.whatsapp ?? "");
    setShowWhatsApp(data.showWhatsApp ?? true);
    setPropertyType(data.propertyType ?? "APARTMENT");
    setListingType(data.listingType ?? "FOR_RENT");
    setPrice(data.price ?? "");
    setBedrooms(data.bedrooms ?? 1);
    setBathrooms(data.bathrooms ?? 1);
    setAmenities(data.amenities ?? []);
    setExpiresAt(data.expiresAt ?? "");
  }, []);

  const draft = useCreateDraft<PropertyDraft>({
    contentType: "PROPERTY",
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
      propertyType,
      listingType,
      price,
      bedrooms,
      bathrooms,
      amenities,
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
      id: "property-preview",
      type: "PROPERTY",
      title: title.trim() || "Your property title",
      description: description.trim() || null,
      whatsapp: showWhatsApp ? whatsapp.trim() || null : null,
      price: price || null,
      currency: "NGN",
      media: media
        .filter((item) => Boolean(item.url || item.previewUrl))
        .map((item) => ({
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
        : null,
    }),
    [
      title,
      description,
      showWhatsApp,
      whatsapp,
      price,
      media,
      geo,
      selectedBusiness,
    ],
  );

  const checklist = buildListingChecklist({
    mediaOk,
    titleOk,
    descriptionOk,
    categoryOk: true,
    locationOk: Boolean(locationId),
    contactOk,
    pricingOk,
    mediaCount: media.length,
  });

  async function publish() {
    try {
      await wizard.runPublish(async () => {
        const data = await publishJson<{ id: string }>("/api/v1/properties", {
          title: title.trim(),
          description: description.trim(),
          propertyType,
          listingType,
          price: Number(price),
          currency: "NGN",
          bedrooms: showRooms ? bedrooms : null,
          bathrooms: showRooms ? bathrooms : null,
          features: amenities.length ? amenities.join(", ") : null,
          locationId,
          placeId: geo?.placeId ?? null,
          categoryId: categoryId || null,
          businessId: businessId || null,
          whatsapp: whatsapp.trim(),
          expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
          media: propertyMediaPayload(media),
        });
        draft.clearDraft();
        toast.success("Property listed");
        return data;
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publish failed");
    }
  }

  if (wizard.phase === "publishing") {
    return (
      <CreateLayout>
        <CreateHeader eyebrow="Create · Property" title="Publishing…" />
        <CreatePublishStages stage={wizard.publishStage} />
      </CreateLayout>
    );
  }

  if (wizard.phase === "success" && wizard.publishedId) {
    return (
      <CreateLayout>
        <CreateSuccess
          title="Your property is live"
          description="People nearby can discover it in the feed and property search."
          viewHref={`/property/${wizard.publishedId}`}
          createAnotherHref="/create/property"
        />
      </CreateLayout>
    );
  }

  if (wizard.phase === "review") {
    return (
      <CreateLayout>
        <CreateReview
          eyebrow="Create · Property"
          discovery={previewCard}
          checklist={checklist}
          onEdit={wizard.goEdit}
          onPublish={() => void publish()}
          publishing={wizard.publishing}
          canPublish={canReview}
          publishLabel="Publish property"
          editLabel="Edit listing"
          summary={
            <>
              <p className="font-medium">Listing summary</p>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                <li>
                  {PROPERTY_TYPES.find((item) => item.value === propertyType)?.label}
                  {" · "}
                  {LISTING_TYPES.find((item) => item.value === listingType)?.label}
                </li>
                <li>
                  {priceLabel}: {formattedPrice ?? "—"}
                </li>
                {showRooms ? (
                  <li>
                    {bedrooms} bed · {bathrooms} bath
                  </li>
                ) : null}
                {amenities.length ? (
                  <li>{amenities.slice(0, 6).join(" · ")}</li>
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
        eyebrow="Create · Property"
        title="List a property"
        description="A premium listing experience — photos, details, and contact in one clear flow."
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
        description="Strong photos get more inquiries. The first image is your cover."
      >
        <PropertyPhotoUploader media={media} setMedia={setMedia} />
      </CreateSectionCard>

      <CreateSectionCard
        id="basics"
        title="Basic information"
        description="Help people understand the listing in seconds."
      >
        <div className="space-y-2">
          <Label htmlFor="property-title">Title</Label>
          <Input
            id="property-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Bright 2-bed in Lekki Phase 1"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="property-description">Description</Label>
          <textarea
            id="property-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={5}
            placeholder="Describe the space, neighbourhood, and who it suits…"
            className="w-full rounded-xl border border-input bg-transparent px-3 py-2.5 text-sm leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>

        <CategoryPicker
          discoveryType="PROPERTY"
          title={title}
          description={description}
          value={categoryId}
          onChange={setCategoryId}
          optional
        />

        <div className="space-y-2">
          <Label>Property type</Label>
          <div
            role="radiogroup"
            aria-label="Property type"
            className="grid gap-2.5"
          >
            {PROPERTY_TYPES.map((item) => {
              const Icon = item.icon;
              const selected = propertyType === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setPropertyType(item.value);
                    if (item.value === "SHORT_LET") {
                      setListingType("SHORT_LET");
                    }
                  }}
                  className={cn(
                    "flex min-h-16 items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    selected
                      ? "border-primary bg-primary/[0.07] shadow-sm ring-1 ring-primary/25"
                      : "border-border/80 bg-card/20 hover:border-primary/35 hover:bg-muted/40",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl",
                      selected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground/80",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 pr-6">
                    <span className="block text-sm font-semibold">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {item.description}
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
          <Label>Listing type</Label>
          <div
            role="tablist"
            aria-label="Listing type"
            className="grid grid-cols-3 gap-1 rounded-2xl border border-border/80 bg-muted/30 p-1"
          >
            {LISTING_TYPES.map((item) => {
              const selected = listingType === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setListingType(item.value)}
                  className={cn(
                    "min-h-11 rounded-xl px-2 text-center text-sm font-medium transition-colors",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    selected
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span className="block">{item.label}</span>
                  <span
                    className={cn(
                      "block text-[10px] font-normal",
                      selected
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground",
                    )}
                  >
                    {item.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="property-price">{priceLabel} (NGN)</Label>
          <Input
            id="property-price"
            inputMode="decimal"
            value={price}
            onChange={(event) => {
              const raw = event.target.value.replace(/[^\d.]/g, "");
              setPrice(raw);
            }}
            placeholder="0"
            className="h-11 rounded-xl tabular-nums"
          />
          <p className="text-xs text-muted-foreground">
            {priceHintForListing(listingType)}
            {formattedPrice ? (
              <span className="mt-0.5 block font-medium text-foreground">
                Shows as {formattedPrice}
                {listingType === "SHORT_LET"
                  ? " / night"
                  : listingType === "FOR_RENT"
                    ? " / year"
                    : ""}
              </span>
            ) : null}
          </p>
        </div>
      </CreateSectionCard>

      {showRooms ? (
        <CreateSectionCard
          id="details"
          title="Property details"
          description="Bedrooms and bathrooms help people filter faster."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberStepper
              id="bedrooms"
              label="Bedrooms"
              value={bedrooms}
              onChange={setBedrooms}
            />
            <NumberStepper
              id="bathrooms"
              label="Bathrooms"
              value={bathrooms}
              onChange={setBathrooms}
            />
          </div>
        </CreateSectionCard>
      ) : null}

      <CreateSectionCard id="amenities" title="Amenities">
        <AmenitiesPicker value={amenities} onChange={setAmenities} />
      </CreateSectionCard>

      <CreateSectionCard
        id="location"
        title="Location"
        description="Search once — area, city, state, and country stay in sync."
      >
        <AtlasLocationPicker value={geo} onChange={setGeo} />
      </CreateSectionCard>

      <CreateSectionCard
        id="contact"
        title="Contact"
        description="Choose how interested people can reach you."
      >
        {ownedBusinesses.length > 0 ? (
          <div className="space-y-2">
            <Label>Business (optional)</Label>
            <div className="grid gap-2">
              {ownedBusinesses.map((business) => {
                const selected = businessId === business.id;
                return (
                  <button
                    key={business.id}
                    type="button"
                    onClick={() =>
                      setBusinessId((prev) =>
                        prev === business.id ? "" : business.id,
                      )
                    }
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-2xl border px-3.5 text-left text-sm transition-colors",
                      selected
                        ? "border-primary bg-primary/5"
                        : "border-border/80 hover:bg-muted/40",
                    )}
                  >
                    <Building2 className="size-4 shrink-0 text-muted-foreground" />
                    <span className="flex-1 font-medium">{business.name}</span>
                    {selected ? <Check className="size-4 text-primary" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="space-y-3 rounded-2xl border border-border/70 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">WhatsApp</p>
              <p className="text-xs text-muted-foreground">
                Primary contact on Atlas listings
              </p>
            </div>
            <button
              type="button"
              aria-pressed={showWhatsApp}
              onClick={() => setShowWhatsApp((prev) => !prev)}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium",
                showWhatsApp
                  ? "border-primary/40 bg-primary/10 text-foreground"
                  : "border-border text-muted-foreground",
              )}
            >
              {showWhatsApp ? (
                <>
                  <Eye className="size-3.5" /> Visible
                </>
              ) : (
                <>
                  <EyeOff className="size-3.5" /> Hidden
                </>
              )}
            </button>
          </div>
          <Input
            id="property-whatsapp"
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            placeholder="+234…"
            className="h-11 rounded-xl"
            disabled={!showWhatsApp}
          />
          {!showWhatsApp ? (
            <p className="text-xs text-amber-500/90">
              WhatsApp must be visible to publish — Atlas routes contact through
              WhatsApp today.
            </p>
          ) : null}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl border border-dashed border-border/70 p-3.5 opacity-70">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Phone className="size-4" />
              Phone
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                Soon
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Direct call visibility is coming next.
            </p>
          </div>
          <div className="rounded-2xl border border-dashed border-border/70 p-3.5 opacity-70">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Mail className="size-4" />
              Email
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                Soon
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Optional email contact is on the roadmap.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="property-expires">Listing expiry (optional)</Label>
          <Input
            id="property-expires"
            type="datetime-local"
            value={expiresAt}
            onChange={(event) => setExpiresAt(event.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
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
        description="Review a live card preview before your listing goes public."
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
            Add photos, title, description, location, price, and WhatsApp to
            continue.
          </p>
        ) : null}
      </CreateSectionCard>
    </CreateLayout>
  );
}
