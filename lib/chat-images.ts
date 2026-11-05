"use client";

import type { ChatImageAttachment } from "@/types";
import { createId } from "@/lib/utils";

/**
 * Client-side preprocessing for images attached to a defense answer.
 *
 * Screenshots are decoded in the browser, downscaled and re-encoded as JPEG so
 * the chat payload stays small enough for the SSE uplink and local storage.
 * Nothing is uploaded to a third-party host.
 */

export const MAX_CHAT_IMAGES = 4;
export const MAX_SOURCE_IMAGE_BYTES = 15 * 1024 * 1024;

const MAX_IMAGE_EDGE = 1024;
const MAX_DATA_URL_CHARS = 260_000;
const JPEG_QUALITIES = [0.72, 0.58, 0.45];
const ACCEPTED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/bmp",
];

export type ChatImageErrorCode = "unsupported" | "too-large" | "decode";

export class ChatImageError extends Error {
  readonly code: ChatImageErrorCode;

  constructor(code: ChatImageErrorCode, message: string) {
    super(message);
    this.name = "ChatImageError";
    this.code = code;
  }
}

export function isSupportedChatImage(file: File): boolean {
  return ACCEPTED_IMAGE_TYPES.includes(file.type.toLowerCase());
}

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
}

async function decodeImage(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      };
    } catch {
      // Fall through to the <img> decoder below.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new ChatImageError("decode", "Image decoding failed."));
      element.src = url;
    });

    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      release: () => URL.revokeObjectURL(url),
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error instanceof ChatImageError
      ? error
      : new ChatImageError("decode", "Image decoding failed.");
  }
}

export async function prepareChatImage(
  file: File,
): Promise<ChatImageAttachment> {
  if (!isSupportedChatImage(file)) {
    throw new ChatImageError(
      "unsupported",
      "Only PNG, JPEG, WebP, GIF or BMP images are supported.",
    );
  }
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    throw new ChatImageError("too-large", "That image is too large.");
  }

  const decoded = await decodeImage(file);

  try {
    if (!decoded.width || !decoded.height) {
      throw new ChatImageError("decode", "Image has no usable dimensions.");
    }

    const longestEdge = Math.max(decoded.width, decoded.height);
    const scale = Math.min(1, MAX_IMAGE_EDGE / longestEdge);
    const targetWidth = Math.max(1, Math.round(decoded.width * scale));
    const targetHeight = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new ChatImageError("decode", "Canvas is unavailable.");
    }

    // JPEG has no alpha channel; flatten transparency onto white so screenshots
    // and exported charts keep readable contrast.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, targetWidth, targetHeight);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(decoded.source, 0, 0, targetWidth, targetHeight);

    let dataUrl = "";
    for (const quality of JPEG_QUALITIES) {
      dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (dataUrl.length <= MAX_DATA_URL_CHARS) break;
    }

    if (!dataUrl || dataUrl.length > MAX_DATA_URL_CHARS) {
      throw new ChatImageError("too-large", "Compressed image is still too large.");
    }

    return {
      id: createId("img"),
      dataUrl,
      mimeType: "image/jpeg",
      name: file.name && file.name !== "image.png" ? file.name : undefined,
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    decoded.release();
  }
}
