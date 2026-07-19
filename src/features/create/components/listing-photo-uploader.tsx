"use client";

import { useRef, useState, type DragEvent, type Dispatch, type SetStateAction } from "react";
import {
  Camera,
  GripVertical,
  ImagePlus,
  Images,
  Loader2,
  RotateCcw,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { UploadedMedia } from "@/features/media/schemas";
import { MAX_MEDIA_ITEMS } from "@/features/media/schemas";
import { cn } from "@/lib/utils";

export type CreateDraftMedia = UploadedMedia & {
  localId: string;
  previewUrl: string;
  uploading?: boolean;
  /** Set when upload failed; item kept for retry. */
  error?: string | null;
  /** Original file retained for retry (not serialized to drafts). */
  file?: File | null;
};

type ListingPhotoUploaderProps = {
  media: CreateDraftMedia[];
  setMedia: Dispatch<SetStateAction<CreateDraftMedia[]>>;
  /** When true, empty state is OK (e.g. optional job cover). */
  optional?: boolean;
  hint?: string;
};

export function ListingPhotoUploader({
  media,
  setMedia,
  optional = false,
  hint,
}: ListingPhotoUploaderProps) {
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [draggingOver, setDraggingOver] = useState(false);
  const [reorderFrom, setReorderFrom] = useState<number | null>(null);

  async function uploadFiles(fileList: FileList | File[] | null) {
    if (!fileList) return;

    const slots = MAX_MEDIA_ITEMS - media.length;
    const files = Array.from(fileList)
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, Math.max(0, slots));

    if (!files.length) {
      toast.error(
        slots <= 0
          ? `You can upload up to ${MAX_MEDIA_ITEMS} photos`
          : "Add image files only",
      );
      return;
    }

    for (const file of files) {
      const localId = crypto.randomUUID();
      const previewUrl = URL.createObjectURL(file);

      setMedia((prev) => {
        if (prev.length >= MAX_MEDIA_ITEMS) return prev;
        return [
          ...prev,
          {
            localId,
            previewUrl,
            url: previewUrl,
            type: "IMAGE" as const,
            sortOrder: prev.length,
            uploading: true,
            error: null,
            file,
          },
        ];
      });

      await uploadOne(localId, file, previewUrl);
    }
  }

  async function uploadOne(
    localId: string,
    file: File,
    previewUrl: string,
  ) {
    const form = new FormData();
    form.set("file", file);
    form.set("bucket", "discoveries");

    setMedia((prev) =>
      prev.map((item) =>
        item.localId === localId
          ? { ...item, uploading: true, error: null }
          : item,
      ),
    );

    try {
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
                previewUrl: payload.data.url || previewUrl,
                uploading: false,
                error: null,
                file: null,
              }
            : item,
        ),
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Upload failed";
      toast.error(message);
      setMedia((prev) =>
        prev.map((item) =>
          item.localId === localId
            ? { ...item, uploading: false, error: message }
            : item,
        ),
      );
    }
  }

  async function retryUpload(localId: string) {
    const item = media.find((m) => m.localId === localId);
    if (!item?.file) {
      toast.error("Original file unavailable — please re-add the photo");
      return;
    }
    await uploadOne(localId, item.file, item.previewUrl);
  }

  function removeAt(localId: string) {
    setMedia((prev) => {
      const next = prev.filter((item) => item.localId !== localId);
      return next.map((item, index) => ({ ...item, sortOrder: index }));
    });
  }

  function setAsCover(index: number) {
    if (index <= 0) return;
    setMedia((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.unshift(item);
      return copy.map((entry, sortOrder) => ({ ...entry, sortOrder }));
    });
  }

  function moveItem(from: number, to: number) {
    if (from === to || from < 0 || to < 0) return;
    setMedia((prev) => {
      if (to >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(from, 1);
      copy.splice(to, 0, item);
      return copy.map((entry, sortOrder) => ({ ...entry, sortOrder }));
    });
  }

  function onDropZone(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDraggingOver(false);
    void uploadFiles(event.dataTransfer.files);
  }

  function onThumbDragStart(index: number) {
    setReorderFrom(index);
  }

  function onThumbDrop(index: number) {
    if (reorderFrom == null) return;
    moveItem(reorderFrom, index);
    setReorderFrom(null);
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDraggingOver(true);
        }}
        onDragLeave={() => setDraggingOver(false)}
        onDrop={onDropZone}
        className={cn(
          "rounded-2xl border border-dashed px-4 py-8 text-center transition-colors",
          draggingOver
            ? "border-primary bg-primary/5"
            : "border-border/80 bg-muted/20",
        )}
      >
        <ImagePlus className="mx-auto size-7 text-muted-foreground" />
        <p className="mt-3 text-sm font-medium">Drag & drop photos here</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {hint ??
            (optional
              ? `Optional cover. First image is the cover · up to ${MAX_MEDIA_ITEMS}.`
              : `The first image becomes the cover. Up to ${MAX_MEDIA_ITEMS} photos.`)}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm font-medium",
              "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            )}
          >
            <Images className="size-4" />
            Gallery
          </button>
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm font-medium",
              "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            )}
          >
            <Camera className="size-4" />
            Camera
          </button>
        </div>

        <input
          ref={galleryRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="hidden"
          onChange={(event) => {
            void uploadFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(event) => {
            void uploadFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {media.length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {media.length} of {MAX_MEDIA_ITEMS} photos
            </span>
            <span>Drag to reorder · first is cover</span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {media.map((item, index) => (
              <div
                key={item.localId}
                draggable
                onDragStart={() => onThumbDragStart(index)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => onThumbDrop(index)}
                className={cn(
                  "group relative aspect-square overflow-hidden rounded-xl border bg-muted",
                  index === 0
                    ? "border-primary ring-1 ring-primary/30"
                    : "border-border/70",
                  reorderFrom === index && "opacity-60",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt=""
                  className="size-full object-cover"
                />
                {item.uploading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                    <Loader2 className="size-4 animate-spin text-white" />
                  </div>
                ) : null}
                {item.error ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/55 px-1">
                    <p className="text-center text-[10px] font-medium text-white">
                      Failed
                    </p>
                    <button
                      type="button"
                      onClick={() => void retryUpload(item.localId)}
                      className="inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-semibold text-foreground"
                    >
                      <RotateCcw className="size-2.5" />
                      Retry
                    </button>
                  </div>
                ) : null}
                {index === 0 ? (
                  <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                    <Star className="size-2.5 fill-current" />
                    Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAsCover(index)}
                    className="absolute top-1.5 left-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    Set cover
                  </button>
                )}
                <span className="absolute bottom-1.5 left-1.5 rounded bg-black/50 p-0.5 text-white">
                  <GripVertical className="size-3" />
                </span>
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => removeAt(item.localId)}
                  className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
