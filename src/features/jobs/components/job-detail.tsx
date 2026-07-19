"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Briefcase,
  Clock,
  Expand,
  MapPin,
  MoreHorizontal,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ImageCarousel } from "@/components/media/ImageCarousel";
import { ShareButton } from "@/components/share/share-sheet";
import { SaveButton } from "@/features/interactions/components/save-button";
import { ReportButton } from "@/features/admin/components/report-button";
import { StickyContactBar } from "@/features/discovery/components/sticky-contact-bar";
import { ServiceMediaLightbox } from "@/features/discovery/components/service-detail/service-media-lightbox";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import { discoveryDetailHref } from "@/features/discovery/utils/href";
import { formatSalaryRange } from "@/features/jobs/schemas";
import { evaluateJobTrust } from "@/features/jobs/utils/trust";
import { trackClientEvent } from "@/features/analytics/services/client-analytics";
import { formatDiscoveryType } from "@/lib/format";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type JobDetailProps = {
  job: DiscoveryWithRelations;
};

function buildWhatsAppUrl(phone: string, title: string) {
  const digits = phone.replace(/[^\d+]/g, "").replace("+", "");
  const text = encodeURIComponent(
    `Hi! I found the “${title}” role on Atlas and I’m interested.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

function labelize(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function JobDetail({ job }: JobDetailProps) {
  const [reportOpen, setReportOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const whatsapp = job.whatsapp ?? job.business?.whatsapp ?? null;
  const company =
    job.organizer ?? job.business?.name ?? "Hiring company";
  const trust = evaluateJobTrust(job);

  const locationLabel = job.place?.name
    ? job.place.name
    : job.location
      ? `${job.location.city}, ${job.location.country}`
      : null;

  const companyHref = job.business?.slug
    ? `/business/${job.business.slug}`
    : job.creator?.username
      ? `/creator/${job.creator.username}`
      : null;

  const avatarUrl =
    job.business?.logoUrl || job.creator?.avatarUrl || null;
  const employmentLabel = job.employmentType
    ? labelize(String(job.employmentType))
    : null;
  const experienceLabel = job.experienceLevel
    ? labelize(String(job.experienceLevel))
    : null;
  const salary = formatSalaryRange({
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    currency: job.currency,
  });

  const requirementList = useMemo(
    () =>
      (job.requirements ?? "")
        .split(/[\n,•·|]+/)
        .map((item) => item.trim())
        .filter((item) => item.length >= 2)
        .slice(0, 16),
    [job.requirements],
  );

  const sharePath = discoveryDetailHref({ id: job.id, type: job.type });
  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `${siteConfig.url}${sharePath}`;
  const sharePayload = {
    url: shareUrl,
    title: job.title,
    text: job.description ?? job.title,
  };

  const carouselImages = useMemo(
    () =>
      job.media
        .filter((item) => item.type === "IMAGE" || item.type === "VIDEO")
        .map((item) => ({
          id: item.id,
          url: item.url,
          thumbnailUrl: item.thumbnailUrl,
          type: item.type as "IMAGE" | "VIDEO",
          alt: job.title,
        })),
    [job.media, job.title],
  );

  useEffect(() => {
    void fetch(`/api/v1/jobs/${job.id}`).catch(() => undefined);
    void fetch(`/api/v1/discoveries/${job.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "JOB_VIEW" }),
    }).catch(() => undefined);
    trackClientEvent({
      event: "job_viewed",
      properties: { discovery_id: job.id, discovery_type: "JOB" },
    });
  }, [job.id]);

  function openGallery(index: number) {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }

  function trackContact() {
    trackClientEvent({
      event: "job_contact_clicked",
      properties: { discovery_id: job.id, discovery_type: "JOB" },
    });
    trackClientEvent({
      event: "application_interest",
      properties: {
        discovery_id: job.id,
        discovery_type: "JOB",
        source: "whatsapp",
      },
    });
    void fetch(`/api/v1/discoveries/${job.id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "WHATSAPP_CONTACT" }),
    }).catch(() => undefined);
  }

  const hasSticky = Boolean(whatsapp);
  const pagePad = hasSticky
    ? "pb-[calc(var(--sticky-cta-height)+var(--chrome-height)+0.5rem)] md:pb-28"
    : "pb-[calc(var(--chrome-height)+1.5rem)]";

  const trustItems = [
    {
      id: "company",
      icon: trust.verifiedCompany ? ShieldCheck : Briefcase,
      title: trust.verifiedCompany ? "Verified company" : "Atlas job listing",
      body: trust.verifiedCompany
        ? "Company identity has been reviewed on Atlas."
        : "Listed on Atlas with direct WhatsApp contact.",
    },
    ...(employmentLabel
      ? [
          {
            id: "employment",
            icon: Clock,
            title: "Employment type",
            body: employmentLabel,
          },
        ]
      : []),
    ...(locationLabel
      ? [
          {
            id: "location",
            icon: MapPin,
            title: "Location",
            body: locationLabel,
          },
        ]
      : []),
    ...(salary
      ? [
          {
            id: "salary",
            icon: Wallet,
            title: "Compensation",
            body: salary,
          },
        ]
      : []),
  ];

  return (
    <article className={cn("atlas-optical-center mx-auto w-full max-w-lg", pagePad)}>
      <section
        id="job-media-hero"
        className="relative -mx-4 -mt-4 overflow-hidden bg-muted md:mx-0 md:-mt-6 md:rounded-[1.75rem] md:border md:border-border/40 md:shadow-media"
        aria-label="Job cover"
      >
        {carouselImages.length > 0 ? (
          <ImageCarousel
            images={carouselImages}
            aspectClassName="aspect-[3/4] min-h-[72vw] max-h-[82dvh] md:aspect-[4/5] md:min-h-[520px] md:max-h-[720px]"
            alt={job.title}
            sizes="(max-width: 768px) 100vw, 640px"
            unoptimized
            preferFullUrl
            showCounter
            showDots
            dotTone="light"
            onIndexChange={setActiveIndex}
            onItemClick={openGallery}
            className="bg-muted"
          />
        ) : (
          <div className="flex aspect-[3/4] min-h-[60vw] flex-col items-center justify-center gap-3 text-muted-foreground md:min-h-[420px]">
            <Briefcase className="size-12 opacity-50" aria-hidden />
            <p className="text-sm">Role cover coming soon</p>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/50 to-transparent md:rounded-b-[1.75rem]" />

        <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap gap-2">
          <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
            {formatDiscoveryType(job.type)}
          </Badge>
          {employmentLabel ? (
            <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
              {employmentLabel}
            </Badge>
          ) : null}
          {experienceLabel ? (
            <Badge className="border-0 bg-black/45 text-white backdrop-blur-md">
              {experienceLabel}
            </Badge>
          ) : null}
        </div>

        {carouselImages.length > 0 ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="absolute right-4 bottom-4 z-10 min-h-11 gap-1.5 border-0 bg-black/45 text-white backdrop-blur-md hover:bg-black/60 hover:text-white"
            onClick={() => openGallery(activeIndex)}
          >
            <Expand className="size-4" aria-hidden />
            View gallery
          </Button>
        ) : null}
      </section>

      <ServiceMediaLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        images={carouselImages}
        initialIndex={lightboxIndex}
        title={job.title}
      />

      <div className="space-y-8 pt-6">
        <section className="flex items-start justify-between gap-3">
          {companyHref ? (
            <Link
              href={companyHref}
              className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Avatar className="size-14 border border-border/50 shadow-soft">
                {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
                <AvatarFallback className="font-display text-base font-semibold">
                  {company.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-1">
                <p className="flex items-center gap-1.5 truncate font-display text-lg font-semibold tracking-tight">
                  {company}
                  {trust.verifiedCompany ? (
                    <BadgeCheck
                      className="size-5 shrink-0 text-premium"
                      aria-label="Verified"
                    />
                  ) : null}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {[employmentLabel, locationLabel]
                    .filter(Boolean)
                    .join(" · ") || "Job listing"}
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <Avatar className="size-14 border border-border/50">
                {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
                <AvatarFallback className="font-display text-base font-semibold">
                  {company.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-1">
                <p className="truncate font-display text-lg font-semibold">
                  {company}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {[employmentLabel, locationLabel].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/50">
              <MoreHorizontal className="size-5" />
              <span className="sr-only">More actions</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuItem
                className="min-h-11 cursor-pointer"
                onClick={() => setReportOpen(true)}
              >
                Report
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </section>

        <header className="space-y-2">
          <h1 className="font-display text-[1.9rem] leading-[1.12] font-semibold tracking-tight text-foreground md:text-[2.2rem]">
            {job.title}
          </h1>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            {employmentLabel ? (
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="size-4 text-primary" aria-hidden />
                {employmentLabel}
              </span>
            ) : null}
            {experienceLabel ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 text-primary" aria-hidden />
                {experienceLabel}
              </span>
            ) : null}
            {locationLabel ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-primary" aria-hidden />
                {locationLabel}
              </span>
            ) : null}
          </div>
        </header>

        <section className="space-y-3" aria-labelledby="about-job-heading">
          <h2
            id="about-job-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            About this role
          </h2>
          {job.description ? (
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground/90">
              {job.description}
            </p>
          ) : (
            <p className="text-[15px] leading-7 text-muted-foreground">
              The employer hasn’t added a full description yet. Message them for
              day-to-day responsibilities and next steps.
            </p>
          )}

          {requirementList.length > 0 ? (
            <div className="space-y-2 pt-1">
              <h3 className="font-display text-base font-semibold tracking-tight">
                Requirements
              </h3>
              <ul className="space-y-2">
                {requirementList.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[15px] leading-relaxed text-foreground/90"
                  >
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <section className="relative overflow-hidden rounded-[1.35rem] border border-border/50 bg-surface p-5 shadow-soft">
          <div
            className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-primary/10 blur-2xl"
            aria-hidden
          />
          <p className="text-caption font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Compensation
          </p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight text-primary md:text-3xl">
            {salary ?? "Salary on request"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {employmentLabel ? `${employmentLabel} role` : "Listed on Atlas"}
            {job.expiresAt
              ? ` · Closes ${new Date(job.expiresAt).toLocaleDateString(undefined, { dateStyle: "medium" })}`
              : ""}
          </p>
        </section>

        {whatsapp ? (
          <section className="hidden space-y-2 md:block" aria-label="Contact">
            <a
              href={buildWhatsAppUrl(whatsapp, job.title)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackContact}
              className="inline-flex min-h-14 w-full items-center justify-center rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-[0_0_32px_rgba(225,29,72,0.28)] outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              Connect about this role
            </a>
            <div className="flex items-center justify-center gap-2 pt-1">
              <SaveButton
                targetType="DISCOVERY"
                targetId={job.id}
                className="min-h-11"
              />
              <ShareButton
                discoveryId={job.id}
                className="min-h-11"
                payload={sharePayload}
              />
            </div>
          </section>
        ) : (
          <section className="flex items-center gap-2" aria-label="Save and share">
            <SaveButton
              targetType="DISCOVERY"
              targetId={job.id}
              className="min-h-12 flex-1"
            />
            <ShareButton
              discoveryId={job.id}
              className="min-h-12 flex-1"
              payload={sharePayload}
            />
          </section>
        )}

        <section className="space-y-3" aria-labelledby="job-trust-heading">
          <h2
            id="job-trust-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            Trust & confidence
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {trustItems.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-border/50 bg-surface/90 p-4 shadow-soft"
                >
                  <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden />
                  </div>
                  <h3 className="font-medium text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </article>
              );
            })}
          </div>
          {trust.signals.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {trust.signals.map((signal) => (
                <Badge key={signal} variant="accent">
                  {signal}
                </Badge>
              ))}
            </div>
          ) : null}
        </section>

        <section className="space-y-3" aria-labelledby="job-info-heading">
          <h2
            id="job-info-heading"
            className="font-display text-lg font-semibold tracking-tight"
          >
            Role details
          </h2>
          <dl className="divide-y divide-border/40 overflow-hidden rounded-2xl border border-border/50 bg-surface/80">
            {[
              employmentLabel
                ? { label: "Employment", value: employmentLabel }
                : null,
              experienceLabel
                ? { label: "Experience", value: experienceLabel }
                : null,
              locationLabel
                ? { label: "Location", value: locationLabel }
                : null,
              job.category
                ? { label: "Category", value: job.category.name }
                : null,
              job.expiresAt
                ? {
                    label: "Closes",
                    value: new Date(job.expiresAt).toLocaleDateString(
                      undefined,
                      { dateStyle: "medium" },
                    ),
                  }
                : null,
            ]
              .filter(Boolean)
              .map((field) => (
                <div
                  key={field!.label}
                  className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-3 px-4 py-3.5"
                >
                  <dt className="text-sm text-muted-foreground">
                    {field!.label}
                  </dt>
                  <dd className="text-sm font-medium text-foreground">
                    {field!.value}
                  </dd>
                </div>
              ))}
          </dl>
        </section>
      </div>

      {reportOpen ? (
        <ReportButton
          targetType="DISCOVERY"
          targetId={job.id}
          open={reportOpen}
          onOpenChange={setReportOpen}
          hideTrigger
        />
      ) : null}

      {whatsapp ? (
        <StickyContactBar
          href={buildWhatsAppUrl(whatsapp, job.title)}
          label="Connect about this role"
          onClick={trackContact}
          className="md:hidden"
        >
          <SaveButton
            targetType="DISCOVERY"
            targetId={job.id}
            size="icon"
            label={false}
            className="min-h-12 min-w-12"
          />
          <ShareButton
            discoveryId={job.id}
            iconOnly
            size="icon"
            className="min-h-12 min-w-12"
            payload={sharePayload}
          />
        </StickyContactBar>
      ) : null}
    </article>
  );
}
