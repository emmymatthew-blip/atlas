"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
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

type Option = { id: string; name: string; ownerId?: string; whatsapp?: string | null };
type Phase = "edit" | "review";

export function CreateEventWizard() {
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
  const [venue, setVenue] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [showWhatsApp, setShowWhatsApp] = useState(true);
  const [publishing, setPublishing] = useState(false);

  const ownedBusinesses = useMemo(
    () => businesses.filter((b) => b.ownerId === currentUserId),
    [businesses, currentUserId],
  );
  const locationId = geo?.locationId ?? "";
  const selectedBusiness = ownedBusinesses.find((item) => item.id === businessId);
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

  const canReview =
    mediaReady &&
    title.trim().length >= 3 &&
    description.trim().length >= 10 &&
    Boolean(locationId) &&
    venue.trim().length >= 2 &&
    Boolean(startsAt) &&
    organizer.trim().length >= 2 &&
    (!showWhatsApp || whatsapp.trim().length === 0 || whatsapp.trim().length >= 7);

  const previewCard = useMemo(
    () => ({
      id: "event-preview",
      type: "EVENT",
      title: title.trim() || "Your event title",
      description: description.trim() || null,
      whatsapp: showWhatsApp && whatsapp.trim() ? whatsapp.trim() : null,
      price: null,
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
      place: venue.trim() ? { name: venue.trim() } : geo?.placeId ? { name: geo.label } : null,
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
      media,
      geo,
      venue,
      selectedBusiness,
    ],
  );

  async function publish() {
    setPublishing(true);
    try {
      const response = await fetch("/api/v1/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId: categoryId || null,
          locationId,
          placeId: geo?.placeId ?? null,
          businessId: businessId || null,
          venue: venue.trim(),
          startsAt: new Date(startsAt).toISOString(),
          endsAt: endsAt ? new Date(endsAt).toISOString() : null,
          organizer: organizer.trim(),
          externalUrl: externalUrl.trim() || null,
          whatsapp: showWhatsApp && whatsapp.trim() ? whatsapp.trim() : null,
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
        throw new Error(payload?.error?.message ?? "Could not publish event");
      }
      toast.success("Event published");
      router.push(`/event/${payload.data.id}`);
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
            Create · Event
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Review before publish
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            This is how your event will appear in Atlas.
          </p>
        </div>

        <CreateSectionCard title="Live preview">
          <DiscoveryCardFrame size="preview" discovery={previewCard} />
          <div className="rounded-2xl border border-border/70 bg-muted/20 p-3 text-sm">
            <p className="font-medium">Event summary</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>{venue.trim()}</li>
              <li>
                Starts {startsAt ? new Date(startsAt).toLocaleString() : "—"}
              </li>
              {endsAt ? (
                <li>Ends {new Date(endsAt).toLocaleString()}</li>
              ) : null}
              <li>Organizer: {organizer.trim()}</li>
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
            Edit event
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
              "Publish event"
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
          Create · Event
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Create an event
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Share what’s happening — registration can stay on your external link.
        </p>
      </div>

      <CreateSectionCard
        id="photos"
        title="Photos"
        description="A strong cover image helps your event stand out in Discover."
      >
        <ListingPhotoUploader media={media} setMedia={setMedia} />
      </CreateSectionCard>

      <CreateSectionCard
        id="basics"
        title="Basic information"
        description="Tell people what the event is about."
      >
        <div className="space-y-2">
          <Label htmlFor="event-title">Title</Label>
          <Input
            id="event-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Weekend jazz night"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="event-description">Description</Label>
          <textarea
            id="event-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder="Lineup, vibe, who should come…"
            className="w-full rounded-xl border border-input bg-transparent px-3 py-2.5 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
        <div className="space-y-2">
          <Label>Category (optional)</Label>
          <CategoryPicker
            discoveryType="EVENT"
            title={title}
            description={description}
            value={categoryId}
            onChange={setCategoryId}
            optional
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="organizer">Organizer</Label>
          <Input
            id="organizer"
            value={organizer}
            onChange={(e) => setOrganizer(e.target.value)}
            placeholder="Host or organisation name"
            className="h-11 rounded-xl"
          />
        </div>
      </CreateSectionCard>

      <CreateSectionCard
        id="schedule"
        title="Schedule"
        description="When does it start — and optionally when it ends?"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="starts">Starts</Label>
            <Input
              id="starts"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ends">Ends (optional)</Label>
            <Input
              id="ends"
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="h-11 rounded-xl"
            />
          </div>
        </div>
      </CreateSectionCard>

      <CreateSectionCard
        id="location"
        title="Location & venue"
        description="City context plus the specific venue or address."
      >
        <div className="space-y-2">
          <Label htmlFor="venue">Venue</Label>
          <Input
            id="venue"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="Venue name or street address"
            className="h-11 rounded-xl"
          />
        </div>
        <AtlasLocationPicker value={geo} onChange={setGeo} />
      </CreateSectionCard>

      <CreateSectionCard
        id="registration"
        title="Registration"
        description="Keep ticketing off Atlas — link out when people need to register."
      >
        <div className="space-y-2">
          <Label htmlFor="external">External registration link (optional)</Label>
          <Input
            id="external"
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="https://…"
            className="h-11 rounded-xl"
          />
        </div>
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
          whatsappRequired={false}
        />
      </CreateSectionCard>

      <CreateSectionCard
        id="publish"
        title="Publish"
        description="Review a live card preview before your event goes live."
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
          Review event
        </Button>
        {!canReview ? (
          <p className="text-center text-xs text-muted-foreground">
            Add photos, title, description, venue, start time, organizer, and
            location to continue.
          </p>
        ) : null}
      </CreateSectionCard>
    </div>
  );
}
