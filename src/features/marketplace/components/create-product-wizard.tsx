"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  Loader2,
  Package,
  Percent,
  Sparkles,
  Tag,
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
import { cn } from "@/lib/utils";

type Option = { id: string; name: string; ownerId?: string; whatsapp?: string | null };
type Phase = "edit" | "review";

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

type CreateProductWizardProps = {
  /** Prefill listing kind (e.g. from `/create/product?kind=DEAL`). */
  initialListingKind?: (typeof LISTING_KINDS)[number]["value"];
};

export function CreateProductWizard({
  initialListingKind = "NEW_PRODUCT",
}: CreateProductWizardProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("edit");
  const [categories, setCategories] = useState<Option[]>([]);
  const [businesses, setBusinesses] = useState<Option[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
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
  const [publishing, setPublishing] = useState(false);

  const ownedBusinesses = useMemo(
    () => businesses.filter((b) => b.ownerId === currentUserId),
    [businesses, currentUserId],
  );
  const locationId = geo?.locationId ?? "";
  const selectedBusiness = ownedBusinesses.find((item) => item.id === businessId);
  const needsExpiry = listingKind === "DEAL" || listingKind === "PROMOTION";
  const priceLabel =
    listingKind === "DEAL" || listingKind === "PROMOTION"
      ? "Deal price"
      : "Selling price";
  const formattedPrice = formatPrice(price, "NGN");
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
    const kind = LISTING_KINDS.find((item) => item.value === listingKind);
    if (kind) setCondition(kind.condition);
  }, [listingKind]);

  useEffect(() => {
    if (businessId && selectedBusiness?.whatsapp && !whatsapp) {
      setWhatsapp(selectedBusiness.whatsapp);
    }
  }, [businessId, selectedBusiness, whatsapp]);

  const canReview =
    mediaReady &&
    title.trim().length >= 3 &&
    description.trim().length >= 10 &&
    Boolean(categoryId) &&
    Boolean(locationId) &&
    price !== "" &&
    Number(price) >= 0 &&
    whatsapp.trim().length >= 7 &&
    showWhatsApp &&
    (!needsExpiry || Boolean(expiresAt));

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

  async function publish() {
    setPublishing(true);
    try {
      const response = await fetch("/api/v1/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
        throw new Error(payload?.error?.message ?? "Could not publish product");
      }
      toast.success("Product published");
      router.push(`/product/${payload.data.id}`);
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
            Create · Product
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Review before publish
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Preview your listing card, then publish or go back to edit.
          </p>
        </div>

        <CreateSectionCard title="Live preview">
          <DiscoveryCardFrame size="preview" discovery={previewCard} />
          <div className="rounded-2xl border border-border/70 bg-muted/20 p-3 text-sm">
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
            Edit listing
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
              "Publish product"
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
          Create · Product
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {listingKind === "DEAL" || listingKind === "PROMOTION"
            ? "Create a deal"
            : "List a product"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {listingKind === "DEAL" || listingKind === "PROMOTION"
            ? "Limited-time offers with clear pricing, photos, and WhatsApp contact."
            : "A premium marketplace listing — photos, pricing, and WhatsApp contact."}
        </p>
      </div>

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

      <CreateSectionCard
        id="publish"
        title="Publish"
        description="Review a live card preview before going public."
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
          Review listing
        </Button>
        {!canReview ? (
          <p className="text-center text-xs text-muted-foreground">
            Add photos, title, description, category, location, price
            {needsExpiry ? ", expiry," : ""} and WhatsApp to continue.
          </p>
        ) : null}
      </CreateSectionCard>
    </div>
  );
}
