import { extractText, getDocumentProxy } from "unpdf";

import { extractPdfFigures } from "@/lib/pdf-figures";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 20 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json({ error: "No file was provided." }, { status: 400 });
    }

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return Response.json(
        { error: "The extraction node only accepts PDF files." },
        { status: 415 },
      );
    }

    if (file.size > MAX_BYTES) {
      return Response.json(
        { error: "PDF exceeds the 20 MB extraction limit." },
        { status: 413 },
      );
    }

    const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
    const result = await extractText(pdf, { mergePages: false });
    const pages = Array.isArray(result.text) ? result.text : [result.text];
    const text = pages.join("\n\n");
    const figures = await extractPdfFigures(pdf, pages, result.totalPages);

    return Response.json({
      text,
      pageCount: result.totalPages,
      figures,
    });
  } catch (error) {
    console.error("[vetrum:pdf-parser]", error);
    return Response.json(
      {
        error:
          "The PDF signal could not be decoded. It may be encrypted, corrupted, or image-only.",
      },
      { status: 422 },
    );
  }
}
