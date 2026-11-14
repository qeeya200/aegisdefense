import type { DocumentChunk } from "@/types";

/** Quoted spans the examiner may use to point back at the source. */
const QUOTE_PATTERN = /[「“"]([^「」“”"]{6,400})[」”"]/g;

export interface QuoteSpan {
  quote: string;
  start: number;
  end: number;
}

export function extractQuotes(content: string): QuoteSpan[] {
  const spans: QuoteSpan[] = [];
  const seen = new Set<string>();

  for (const match of content.matchAll(QUOTE_PATTERN)) {
    const quote = match[1]?.trim();
    if (!quote || quote.length < 6) continue;
    const normalized = normalizeQuote(quote);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    const start = match.index ?? 0;
    spans.push({
      quote,
      start,
      end: start + match[0].length,
    });
  }

  return spans;
}

export function normalizeQuote(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[，。；：、！？·"'“”‘’「」『』（）()【】[\]—…]/g, "")
    .trim();
}

export interface ChunkMatch {
  index: number;
  chunk: DocumentChunk;
}

/**
 * Locate the chunk a quote came from. Exact (normalized) containment first,
 * then a short prefix so paraphrased or re-punctuated quotes still resolve.
 */
export function findChunkByQuote(
  chunks: DocumentChunk[],
  quote: string,
): ChunkMatch | null {
  const needle = normalizeQuote(quote);
  if (needle.length < 4) return null;

  for (const chunk of chunks) {
    if (normalizeQuote(chunk.content).includes(needle)) {
      return { index: chunk.index, chunk };
    }
  }

  const prefix = needle.slice(0, 12);
  if (prefix.length < 6) return null;

  for (const chunk of chunks) {
    if (normalizeQuote(chunk.content).includes(prefix)) {
      return { index: chunk.index, chunk };
    }
  }

  return null;
}
