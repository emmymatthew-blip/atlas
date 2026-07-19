"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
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

type EventDraft = CreateListingBaseDraft & {
  venue: string;
  startsAt: string;
  endsAt: string;
  organizer: string;
  externalUrl: string;
};

export function CreateEventWizard() {
  const { ownedBusinesses } = useCreateOptions();
  const wizard = useCreateWizard({ sections: EVENT_STYLE_SECTIONS });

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

  const selectedBusiness = ownedBusinesses.find((item) => item.id === businessId);
  const locationId = geo?.locationId ?? "";
  const mediaOk = isMediaReady(media);
  const titleOk = title.trim().length >= 3;
  const descriptionOk = description.trim().length >= 10;
  const detailsOk =
    venue.trim().length >= 2 &&
    Boolean(startsAt) &&
    organizer.trim().length >= 2;
  const contactOk =
    !showWhatsApp ||
    whatsapp.trim().length === 0 ||
    whatsapp.trim().length >= 7;
  const canReview =
    mediaOk &&
    titleOk &&
    descriptionOk &&
    Boolean(locationId) &&
    detailsOk &&
    contactOk;

  const completed = useMemo(() => {
    const ids: CreateSectionId[] = [];
    if (mediaOk) ids.push("media");
    if (titleOk && descriptionOk) ids.push("basics");
    if (categoryId) ids.push("category");
    if (locationId) ids.push("location");
    if (businessId) ids.push("business");
    if (detailsOk) ids.push("details");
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
    detailsOk,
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
    (): EventDraft => ({
      media: media.map(({ file: _file, ...rest }) => rest),
      title,
      description,
      categoryId,
      geo,
      businessId,
      whatsapp,
      showWhatsApp,
      venue,
      startsAt,
      endsAt,
      organizer,
      externalUrl,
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
      venue,
      startsAt,
      endsAt,
      organizer,
      externalUrl,
    ],
  );

  const applyDraft = useCallback((data: EventDraft) => {
    setMedia(data.media ?? []);
    setTitle(data.title ?? "");
    setDescription(data.description ?? "");
    setCategoryId(data.categoryId ?? "");
    setGeo(data.geo ?? null);
    setBusinessId(data.businessId ?? "");
    setWhatsapp(data.whatsapp ?? "");
    setShowWhatsApp(data.showWhatsApp ?? true);
    setVenue(data.venue ?? "");
    setStartsAt(data.startsAt ?? "");
    setEndsAt(data.endsAt ?? "");
    setOrganizer(data.organizer ?? "");
    setExternalUrl(data.externalUrl ?? "");
  }, []);

  const draft = useCreateDraft<EventDraft>({
    contentType: "EVENT",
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
      venue,
      startsAt,
      endsAt,
      organizer,
      externalUrl,
      media: media.map((m) => m.localId + (m.url ?? "")),
    }),
    disabled: wizard.phase === "success" || wizard.phase === "publishing",
  });

  useUnsavedChanges(
    wizard.phase === "edit" && (title.length > 0 || media.length > 0),
  );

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
      place: venue.trim()
        ? { name: venue.trim() }
        : geo?.placeId
          ? { name: geo.label }
          : null,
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

  const checklist = buildListingChecklist({
    mediaOk,
    titleOk,
    descriptionOk,
    categoryOk: true,
    locationOk: Boolean(locationId),
    contactOk,
    mediaCount: media.length,
  });

  async function publish() {
    try {
      await wizard.runPublish(async () => {
        const data = await publishJson<{ id: string }>("/api/v1/events", {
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
          media: mediaPayload(media),
        });
        draft.clearDraft();
        toast.success("Event published");
        return data;
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publish failed");
    }
  }

  if (wizard.phase === "publishing") {
    return (
      <CreateLayout>
        <CreateHeader eyebrow="Create · Event" title="Publishing…" />
        <CreatePublishStages stage={wizard.publishStage} />
      </CreateLayout>
    );
  }

  if (wizard.phase === "success" && wizard.publishedId) {
    return (
      <CreateLayout>
        <CreateSuccess
          title="Your event is live"
          description="People nearby can discover it in the feed and Events."
          viewHref={`/event/${wizard.publishedId}`}
          createAnotherHref="/create/event"
        />
      </CreateLayout>
    );
  }

  if (wizard.phase === "review") {
    return (
      <CreateLayout>
        <CreateReview
          eyebrow="Create · Event"
          discovery={previewCard}
          checklist={checklist}
          onEdit={wizard.goEdit}
          onPublish={() => void publish()}
          publishing={wizard.publishing}
          canPublish={canReview}
          publishLabel="Publish event"
          editLabel="Edit event"
          summary={
            <>
              <p className="font-medium">Event summary</p>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                <li>{venue.trim()}</li>
                <li>
                  Starts {startsAt ? new Date(startsAt).toLocaleString() : "—"}
                </li>
                {endsAt ? <li>Ends {new Date(endsAt).toLocaleString()}</li> : null}
                <li>Organizer: {organizer.trim()}</li>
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
        eyebrow="Create · Event"
        title="Create an event"
        description="Share what’s happening — registration can stay on your external link."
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
        description="Review a live card preview before your event goes live."
      >
        <Button
          type="button"
          className="min-h-11 w-full"
          disabled={!canReview}
          onClick={wizard.goReview}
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
    </CreateLayout>
  );
}
