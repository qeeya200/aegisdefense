import "server-only";

import { getDocumentProxy, getResolvedPDFJS } from "unpdf";
import type { DocumentFigure } from "@/types";
import {
  encodeFigureWithinBudget,
  figureSignature,
  hasMeaningfulFigureContent,
} from "@/lib/pdf-images";

type PDFProxy = Awaited<ReturnType<typeof getDocumentProxy>>;
type PageProxy = Awaited<ReturnType<PDFProxy["getPage"]>>;

const MAX_FIGURES = 6;
const MAX_FIGURES_PER_PAGE = 2;
const MAX_SCAN_PAGES = 40;
const MAX_FIGURE_EDGE = 1024;
const MAX_FIGURE_BYTES = 150_000;
const MIN_FIGURE_EDGE = 80;
const MAX_DECODED_PIXELS = 8_000_000;
const SCAN_BUDGET_MS = 15_000;
const CONTEXT_CHARS = 240;

interface ResolvedImageData {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

interface Candidate {
  key: string;
  width: number;
  height: number;
}

/**
 * Serialises figure extraction: the PDF.js warning filter below temporarily
 * patches console methods, so two concurrent parses must not overlap.
 */
let extractionLock: Promise<unknown> = Promise.resolve();

export function runFigureExtraction<T>(task: () => Promise<T>): Promise<T> {
  const run = extractionLock.then(task, task);
  extractionLock = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function pageContext(rawPage: string | undefined, pageNumber: number): string {
  const text = (rawPage ?? "").replace(/\s+/g, " ").trim();
  if (!text) return `Page ${pageNumber}`;

  const excerpt =
    text.length > CONTEXT_CHARS
      ? `${text.slice(0, CONTEXT_CHARS).trimEnd()}…`
      : text;

  return `Page ${pageNumber}: ${excerpt}`;
}

function createIdentityMatrix() {
  return {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 0,
    f: 0,
    invertSelf(this: unknown) {
      return this;
    },
    multiplySelf(this: unknown) {
      return this;
    },
    preMultiplySelf(this: unknown) {
      return this;
    },
    translateSelf(this: unknown) {
      return this;
    },
    scaleSelf(this: unknown) {
      return this;
    },
    rotateSelf(this: unknown) {
      return this;
    },
  };
}

function createStubContext(canvas: { width: number; height: number }) {
  const target: Record<string, unknown> = {
    canvas,
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
  };

  return new Proxy(target, {
    get(object, property: string | symbol) {
      if (Reflect.has(object, property)) return Reflect.get(object, property);
      if (property === "getTransform") return () => createIdentityMatrix();
      if (property === "getLineDash") return () => [];
      if (property === "measureText") return () => ({ width: 0 });
      if (property === "createImageData" || property === "getImageData") {
        return (x: number, y: number, width = x, height = y) => ({
          data: new Uint8ClampedArray(width * height * 4),
          width,
          height,
        });
      }
      return () => undefined;
    },
    set(object, property, value) {
      return Reflect.set(object, property, value);
    },
  }) as unknown as CanvasRenderingContext2D;
}

function createStubCanvas(width: number, height: number) {
  const canvas = {
    width,
    height,
    style: {},
    getContext: (_contextId?: string) => createStubContext(canvas),
  };
  return canvas;
}

/**
 * PDF.js resolves embedded image objects only while a page is being painted.
 * A web-free stub canvas lets the render pass run far enough to decode every
 * image without shipping a full graphics stack on the server.
 */
async function resolvePageImages(page: PageProxy): Promise<void> {
  const viewport = page.getViewport({ scale: 1 });
  const canvas = createStubCanvas(viewport.width, viewport.height);

  try {
    await page.render({
      canvasContext: canvas.getContext("2d"),
      viewport,
    }).promise;
  } catch {
    // Decoded image objects are stored before drawing fails; keep them.
  }
}

function readImage(page: PageProxy, key: string): ResolvedImageData | null {
  let image: unknown;
  try {
    image = page.objs.get(key);
  } catch {
    return null;
  }
  if (typeof image !== "object" || image === null) return null;

  const record = image as {
    width?: unknown;
    height?: unknown;
    data?: unknown;
  };
  const width = typeof record.width === "number" ? record.width : 0;
  const height = typeof record.height === "number" ? record.height : 0;
  const data = record.data;

  if (!width || !height) return null;
  if (
    !(data instanceof Uint8ClampedArray) &&
    !(data instanceof Uint8Array)
  ) {
    return null;
  }

  return {
    width,
    height,
    data: data as Uint8ClampedArray,
  };
}

function channelsFor(image: ResolvedImageData): 1 | 3 | 4 | null {
  const channels = image.data.length / (image.width * image.height);
  if (channels === 1 || channels === 3 || channels === 4) return channels;
  return null;
}

function collectCandidates(fnArray: number[], argsArray: unknown[], op: number) {
  const candidates: Candidate[] = [];

  for (let index = 0; index < fnArray.length; index += 1) {
    if (fnArray[index] !== op) continue;

    const args = argsArray[index];
    if (!Array.isArray(args)) continue;

    const key = args[0];
    const width = args[1];
    const height = args[2];
    if (typeof key !== "string") continue;
    if (typeof width !== "number" || typeof height !== "number") continue;
    if (width < MIN_FIGURE_EDGE || height < MIN_FIGURE_EDGE) continue;
    if (width * height > MAX_DECODED_PIXELS) continue;

    candidates.push({ key, width, height });
  }

  return candidates;
}

async function quiet<T>(task: () => Promise<T>): Promise<T> {
  const originalLog = console.log;
  const originalWarn = console.warn;

  const filtered = (original: typeof console.log) =>
    (...args: unknown[]) => {
      const first = args[0];
      if (
        typeof first === "string" &&
        (first.startsWith("Warning: getPathGenerator") ||
          first.startsWith("Error: getPathGenerator") ||
          first.includes("Requesting object that isn't resolved yet"))
      ) {
        return;
      }
      original(...args);
    };

  console.log = filtered(originalLog);
  console.warn = filtered(originalWarn);

  try {
    return await task();
  } finally {
    console.log = originalLog;
    console.warn = originalWarn;
  }
}

export async function extractPdfFigures(
  pdf: PDFProxy,
  pages: string[],
  totalPages: number,
): Promise<DocumentFigure[]> {
  return runFigureExtraction(async () => {
    const { OPS } = await getResolvedPDFJS();
    const paintImageXObject = OPS.paintImageXObject as number;

    const figures: DocumentFigure[] = [];
    const seen = new Set<string>();
    const startedAt = Date.now();
    const pageLimit = Math.min(totalPages, MAX_SCAN_PAGES);

    for (
      let pageNumber = 1;
      pageNumber <= pageLimit && figures.length < MAX_FIGURES;
      pageNumber += 1
    ) {
      if (Date.now() - startedAt > SCAN_BUDGET_MS) break;

      let page: PageProxy;
      let candidates: Candidate[];

      try {
        page = await pdf.getPage(pageNumber);
        const operatorList = await page.getOperatorList();
        candidates = collectCandidates(
          operatorList.fnArray as number[],
          operatorList.argsArray as unknown[],
          paintImageXObject,
        );
      } catch (error) {
        console.warn(`[vetrum:pdf-figures] page ${pageNumber} skipped`, error);
        continue;
      }

      if (candidates.length === 0) continue;

      const wanted = candidates.slice(
        0,
        Math.min(
          MAX_FIGURES_PER_PAGE,
          MAX_FIGURES - figures.length,
        ),
      );

      await quiet(() => resolvePageImages(page));

      for (const candidate of wanted) {
        const image = readImage(page, candidate.key);
        if (!image) continue;

        const channels = channelsFor(image);
        if (!channels) continue;
        if (!hasMeaningfulFigureContent(image.data, image.width, image.height, channels)) {
          continue;
        }

        const signature = figureSignature(
          image.data,
          image.width,
          image.height,
          channels,
        );
        if (seen.has(signature)) continue;

        const encoded = encodeFigureWithinBudget(
          image.data,
          image.width,
          image.height,
          channels,
          { maxEdge: MAX_FIGURE_EDGE, maxBytes: MAX_FIGURE_BYTES },
        );
        if (!encoded) continue;

        seen.add(signature);

        figures.push({
          id: `figure-p${pageNumber}-${figures.length + 1}`,
          mimeType: "image/png",
          dataUrl: `data:image/png;base64,${encoded.data.toString("base64")}`,
          width: encoded.width,
          height: encoded.height,
          page: pageNumber,
          context: pageContext(pages[pageNumber - 1], pageNumber),
          name: `Page ${pageNumber} figure ${figures.length + 1}`,
        });
      }

      if (figures.length >= MAX_FIGURES) break;
    }

    return figures;
  });
}
