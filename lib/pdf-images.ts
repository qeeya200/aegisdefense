import "server-only";

import { deflateSync } from "node:zlib";

/**
 * Minimal PNG encoder for the PDF figure pipeline.
 *
 * The parser hands us raw PDF.js pixel buffers (1/3/4 channels). No image
 * library is installed on the server, so this module downsamples those buffers
 * and writes a standards-compliant PNG by hand. Output stays small enough to
 * travel in the defense payload and in browser storage.
 */

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value;
  }
  return table;
})();

function crc32(buffer: Buffer): number {
  let crc = -1;
  for (let index = 0; index < buffer.length; index += 1) {
    crc = CRC_TABLE[(crc ^ buffer[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ -1) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuffer = Buffer.from(type, "ascii");
  const lengthBuffer = Buffer.alloc(4);
  lengthBuffer.writeUInt32BE(data.length, 0);
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([lengthBuffer, typeBuffer, data, crcBuffer]);
}

export interface EncodedFigure {
  data: Buffer;
  width: number;
  height: number;
}

function encodePng(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  channels: 1 | 3 | 4,
): Buffer {
  const rowLength = width * channels;
  const raw = Buffer.alloc((rowLength + 1) * height);

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * rowLength;
    const target = y * (rowLength + 1);
    // Filter byte 0 (None) keeps the encoder simple; zlib still compresses flat
    // chart colours well.
    raw[target] = 0;
    raw.set(pixels.subarray(rowStart, rowStart + rowLength), target + 1);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = channels === 1 ? 0 : channels === 3 ? 2 : 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    PNG_SIGNATURE,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Box-filter downsample: averages the source rect that maps to each pixel. */
function resizePixels(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  channels: 1 | 3 | 4,
  targetWidth: number,
  targetHeight: number,
): Uint8ClampedArray {
  const output = new Uint8ClampedArray(
    targetWidth * targetHeight * channels,
  );
  const scaleX = width / targetWidth;
  const scaleY = height / targetHeight;

  for (let y = 0; y < targetHeight; y += 1) {
    const sourceY0 = Math.floor(y * scaleY);
    const sourceY1 = Math.max(
      sourceY0 + 1,
      Math.min(height, Math.ceil((y + 1) * scaleY)),
    );

    for (let x = 0; x < targetWidth; x += 1) {
      const sourceX0 = Math.floor(x * scaleX);
      const sourceX1 = Math.max(
        sourceX0 + 1,
        Math.min(width, Math.ceil((x + 1) * scaleX)),
      );

      const count = (sourceY1 - sourceY0) * (sourceX1 - sourceX0);
      const target = (y * targetWidth + x) * channels;

      for (let channel = 0; channel < channels; channel += 1) {
        let total = 0;
        for (let sourceY = sourceY0; sourceY < sourceY1; sourceY += 1) {
          const rowStart = sourceY * width;
          for (let sourceX = sourceX0; sourceX < sourceX1; sourceX += 1) {
            total += pixels[(rowStart + sourceX) * channels + channel];
          }
        }
        output[target + channel] = Math.round(total / count);
      }
    }
  }

  return output;
}

export interface EncodeFigureOptions {
  maxEdge: number;
  maxBytes: number;
}

/**
 * Resizes and encodes a figure, progressively shrinking it until it fits the
 * byte budget. Returns null when even the smallest attempt is too large.
 */
export function encodeFigureWithinBudget(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  channels: 1 | 3 | 4,
  options: EncodeFigureOptions,
): EncodedFigure | null {
  const longestEdge = Math.max(width, height);
  let scale = Math.min(1, options.maxEdge / longestEdge);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const targetWidth = Math.max(32, Math.round(width * scale));
    const targetHeight = Math.max(32, Math.round(height * scale));
    const resized =
      scale >= 1
        ? pixels
        : resizePixels(
            pixels,
            width,
            height,
            channels,
            targetWidth,
            targetHeight,
          );
    const buffer = encodePng(
      resized,
      scale >= 1 ? width : targetWidth,
      scale >= 1 ? height : targetHeight,
      channels,
    );

    if (buffer.length <= options.maxBytes) {
      return {
        data: buffer,
        width: scale >= 1 ? width : targetWidth,
        height: scale >= 1 ? height : targetHeight,
      };
    }

    scale *= 0.72;
    if (scale < 0.28) break;
  }

  return null;
}

/**
 * Cheap content check: drops blank backgrounds, transparent masks and flat
 * colour blocks that would only waste tokens.
 */
export function hasMeaningfulFigureContent(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  channels: 1 | 3 | 4,
): boolean {
  const pixelCount = width * height;
  if (pixelCount === 0) return false;

  const stride = Math.max(1, Math.floor(pixelCount / 4_000));
  let minLuminance = 255;
  let maxLuminance = 0;
  let visibleSamples = 0;
  let samples = 0;

  for (let pixel = 0; pixel < pixelCount; pixel += stride) {
    const offset = pixel * channels;
    if (channels === 4 && pixels[offset + 3] < 16) continue;

    const luminance =
      channels === 1
        ? pixels[offset]
        : Math.round(
            0.299 * pixels[offset] +
              0.587 * pixels[offset + 1] +
              0.114 * pixels[offset + 2],
          );

    if (luminance < minLuminance) minLuminance = luminance;
    if (luminance > maxLuminance) maxLuminance = luminance;
    visibleSamples += 1;
    samples += 1;
  }

  if (samples === 0 || visibleSamples < samples * 0.05) return false;
  return maxLuminance - minLuminance >= 12;
}

/** Cheap perceptual signature used to skip duplicate XObjects across pages. */
export function figureSignature(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  channels: 1 | 3 | 4,
): string {
  const total = width * height * channels;
  const samples: number[] = [width, height, channels];
  const stride = Math.max(1, Math.floor(total / 32));

  for (let index = 0; index < total && samples.length < 35; index += stride) {
    samples.push(pixels[index] >> 3);
  }

  return samples.join("-");
}
