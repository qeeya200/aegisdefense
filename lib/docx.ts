/**
 * Minimal DOCX text extraction for the judge knowledge-base uploader.
 *
 * A DOCX is a ZIP archive; `word/document.xml` holds the visible text. We read
 * the central directory, inflate that single entry with the browser's native
 * DecompressionStream, and flatten the XML into paragraphs.
 */

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const LOCAL_SIGNATURE = 0x04034b50;
const DOCUMENT_ENTRY = "word/document.xml";

function findEndOfCentralDirectory(view: DataView): number {
  const min = Math.max(0, view.byteLength - 65_558);
  for (let offset = view.byteLength - 22; offset >= min; offset -= 1) {
    if (view.getUint32(offset, true) === EOCD_SIGNATURE) return offset;
  }
  return -1;
}

async function readZipEntry(
  buffer: ArrayBuffer,
  entryName: string,
): Promise<string> {
  const view = new DataView(buffer);
  const eocd = findEndOfCentralDirectory(view);
  if (eocd < 0) throw new Error("Not a valid DOCX archive.");

  const totalEntries = view.getUint16(eocd + 10, true);
  const centralOffset = view.getUint32(eocd + 16, true);

  let offset = centralOffset;
  for (let index = 0; index < totalEntries; index += 1) {
    if (view.getUint32(offset, true) !== CENTRAL_SIGNATURE) {
      throw new Error("The DOCX central directory is malformed.");
    }

    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = new TextDecoder().decode(
      new Uint8Array(buffer, offset + 46, nameLength),
    );

    if (name === entryName) {
      if (view.getUint32(localOffset, true) !== LOCAL_SIGNATURE) {
        throw new Error("The DOCX entry header is malformed.");
      }
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLength + localExtraLength;
      const data = new Uint8Array(buffer, dataStart, compressedSize);

      if (method === 0) {
        return new TextDecoder().decode(data);
      }
      if (method !== 8) {
        throw new Error("Unsupported DOCX compression method.");
      }
      if (typeof DecompressionStream === "undefined") {
        throw new Error(
          "This browser cannot decompress DOCX files. Export as PDF or TXT instead.",
        );
      }
      const stream = new Blob([data])
        .stream()
        .pipeThrough(new DecompressionStream("deflate-raw"));
      return new Response(stream).text();
    }

    offset += 46 + nameLength + extraLength + commentLength;
  }

  throw new Error("The DOCX archive has no document body.");
}

function xmlToText(xml: string): string {
  const document = new DOMParser().parseFromString(xml, "application/xml");
  if (document.getElementsByTagName("parsererror").length > 0) {
    throw new Error("The DOCX document XML could not be parsed.");
  }

  const paragraphs = Array.from(document.getElementsByTagName("w:p"))
    .map((paragraph) =>
      Array.from(paragraph.getElementsByTagName("w:t"))
        .map((node) => node.textContent ?? "")
        .join(""),
    )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (paragraphs) return paragraphs;

  return Array.from(document.getElementsByTagName("w:t"))
    .map((node) => node.textContent ?? "")
    .join(" ")
    .trim();
}

export async function extractDocxText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const xml = await readZipEntry(buffer, DOCUMENT_ENTRY);
  const text = xmlToText(xml);

  if (text.length < 40) {
    throw new Error("The DOCX file contains too little readable text.");
  }

  return text;
}
