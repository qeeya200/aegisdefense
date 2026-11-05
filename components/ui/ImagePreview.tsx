"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PreviewImage {
  id: string;
  dataUrl: string;
  name?: string;
}

interface ImageLightboxProps {
  image: PreviewImage | null;
  onClose: () => void;
  viewLabel: string;
  closeLabel: string;
}

/** Full-screen image viewer. Rendered in a portal so cards cannot clip it. */
export function ImageLightbox({
  image,
  onClose,
  viewLabel,
  closeLabel,
}: ImageLightboxProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!image) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [image, onClose]);

  if (!mounted || !image) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={viewLabel}
      onClick={onClose}
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-[#0b1220]/90 p-4 backdrop-blur-md"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[#ffffff]/15 bg-[#0b1220]/80 text-[#e2e8f0] backdrop-blur-sm transition-colors hover:border-cyan-400/50 hover:text-[#ffffff]"
      >
        <X className="h-4 w-4" />
      </button>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.dataUrl}
        alt={image.name ?? viewLabel}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[84vh] max-w-[92vw] rounded-xl border border-[#ffffff]/15 object-contain shadow-2xl"
      />
    </div>,
    document.body,
  );
}

interface AttachedImageGridProps {
  images: PreviewImage[];
  onOpen: (image: PreviewImage) => void;
  label: string;
  className?: string;
}

export function AttachedImageGrid({
  images,
  onOpen,
  label,
  className,
}: AttachedImageGridProps) {
  if (images.length === 0) return null;

  return (
    <div className={cn("grid grid-cols-2 gap-2", className)}>
      {images.map((image) => (
        <button
          key={image.id}
          type="button"
          onClick={() => onOpen(image)}
          aria-label={`${label}: ${image.name ?? image.id}`}
          className="group relative overflow-hidden rounded-lg border border-line/60 bg-[#ffffff] shadow-sm transition-transform duration-200 hover:scale-[1.015] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 dark:bg-[#0b1220]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.dataUrl}
            alt={image.name ?? label}
            loading="lazy"
            className="h-24 w-full object-cover"
          />
          <span className="pointer-events-none absolute inset-0 grid place-items-center bg-[#0f172a]/0 opacity-0 transition-all duration-200 group-hover:bg-[#0f172a]/35 group-hover:opacity-100">
            <Maximize2 className="h-4 w-4 text-white" />
          </span>
        </button>
      ))}
    </div>
  );
}

interface MessageRichTextProps {
  content: string;
  onOpen: (image: PreviewImage) => void;
  imageLabel: string;
  className?: string;
}

interface RichSegment {
  text?: string;
  image?: PreviewImage & { alt: string };
}

const MARKDOWN_IMAGE_PATTERN =
  /!\[([^\]]*)\]\((data:image\/(?:png|jpeg|jpg|webp|gif|bmp);base64,[^)]+|https?:\/\/[^)\s]+)\)/gi;

function splitRichContent(content: string): RichSegment[] {
  const pattern = new RegExp(MARKDOWN_IMAGE_PATTERN.source, "gi");
  const segments: RichSegment[] = [];
  let cursor = 0;
  let match = pattern.exec(content);
  let index = 0;

  while (match !== null) {
    if (match.index > cursor) {
      segments.push({ text: content.slice(cursor, match.index) });
    }
    segments.push({
      image: {
        id: `inline-image-${index}`,
        dataUrl: match[2],
        alt: match[1] || "Image",
      },
      text: undefined,
    });
    index += 1;
    cursor = match.index + match[0].length;
    match = pattern.exec(content);
  }

  if (cursor < content.length) {
    segments.push({ text: content.slice(cursor) });
  }

  return segments;
}

/**
 * Renders transcript text and any markdown-embedded images (`![](url)`).
 * Plain text keeps its line breaks; images become rounded, zoomable thumbnails.
 */
export function MessageRichText({
  content,
  onOpen,
  imageLabel,
  className,
}: MessageRichTextProps) {
  const segments = splitRichContent(content);

  return (
    <div className={cn("space-y-2", className)}>
      {segments.map((segment, index) => {
        if (segment.image) {
          const image = segment.image;
          return (
            <button
              key={`${image.id}-${index}`}
              type="button"
              onClick={() => onOpen(image)}
              className="block max-w-full overflow-hidden rounded-lg border border-line/60 bg-[#ffffff] shadow-sm transition-opacity hover:opacity-90 dark:bg-[#0b1220]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.dataUrl}
                alt={image.alt || imageLabel}
                loading="lazy"
                className="max-h-64 w-auto max-w-full object-contain"
              />
            </button>
          );
        }

        const text = segment.text ?? "";
        if (!text.trim()) return null;

        return (
          <p
            key={`text-${index}`}
            className="whitespace-pre-wrap break-words"
          >
            {text}
          </p>
        );
      })}
    </div>
  );
}
