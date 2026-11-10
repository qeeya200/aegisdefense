"use client";

import { Maximize2, X } from "lucide-react";
import { Modal, ModalContent } from "@heroui/react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export interface PreviewImage {
  id: string;
  dataUrl: string;
  name?: string;
}

const IMAGE_TILE_BUTTON_CLASS =
  "block h-auto min-w-0 overflow-hidden rounded-lg border border-line/60 bg-[#ffffff] p-0 shadow-sm dark:bg-[#0b1220]";

interface ImageLightboxProps {
  image: PreviewImage | null;
  onClose: () => void;
  viewLabel: string;
  closeLabel: string;
}

/** Full-screen image viewer backed by HeroUI Modal. */
export function ImageLightbox({
  image,
  onClose,
  viewLabel,
  closeLabel,
}: ImageLightboxProps) {
  if (!image) return null;

  return (
    <Modal
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      hideCloseButton
      size="full"
      backdrop="blur"
      classNames={{
        base: "bg-transparent shadow-none",
        backdrop: "bg-[#0b1220]/90 backdrop-blur-md",
        wrapper: "p-4",
      }}
    >
      <ModalContent className="relative flex h-full w-full items-center justify-center bg-transparent p-0 shadow-none">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute right-0 top-0 z-10 h-9 w-9 min-w-9 rounded-full border border-[#ffffff]/15 bg-[#0b1220]/80 text-[#e2e8f0] backdrop-blur-sm hover:border-cyan-400/50 hover:text-[#ffffff]"
        >
          <X className="h-4 w-4" />
        </Button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.dataUrl}
          alt={image.name ?? viewLabel}
          className="max-h-[84vh] max-w-[92vw] rounded-xl border border-[#ffffff]/15 object-contain shadow-2xl"
        />
      </ModalContent>
    </Modal>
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
        <Button
          key={image.id}
          type="button"
          size="icon"
          onClick={() => onOpen(image)}
          aria-label={`${label}: ${image.name ?? image.id}`}
          className={cn(
            IMAGE_TILE_BUTTON_CLASS,
            "group relative w-full transition-transform duration-200 hover:scale-[1.015] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50",
          )}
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
        </Button>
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
            <Button
              key={`${image.id}-${index}`}
              type="button"
              size="icon"
              onClick={() => onOpen(image)}
              className={cn(
                IMAGE_TILE_BUTTON_CLASS,
                "w-auto max-w-full transition-opacity hover:opacity-90",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.dataUrl}
                alt={image.alt || imageLabel}
                loading="lazy"
                className="max-h-64 w-auto max-w-full object-contain"
              />
            </Button>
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
