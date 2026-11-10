import { getSessionUser, isAdmin } from "@/lib/auth";
import { getFileExport, getFileOriginal } from "@/lib/cloud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: { id: string };
}

function contentDisposition(fileName: string, fallbackName: string): string {
  const safe =
    fileName
      .replace(/[\\/:*?"<>|\r\n]+/g, "_")
      .trim()
      .slice(0, 120) || fallbackName;
  const ascii = safe.replace(/[^\x20-\x7E]/g, "_") || fallbackName;
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(safe)}`;
}

/**
 * GET /api/admin/files/:id/download
 *
 * Prefers the uploaded binary (original PDF/Markdown/DOCX/TXT). Files archived
 * before original storage existed fall back to the parsed dossier JSON.
 */
export async function GET(_request: Request, { params }: RouteContext) {
  const admin = await getSessionUser();
  if (!isAdmin(admin)) {
    return Response.json(
      {
        error: {
          code: "FORBIDDEN",
          message: "Administrator privileges are required.",
        },
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const file = await getFileExport(params.id);
  if (!file) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "File not found." } },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  const original = await getFileOriginal(params.id);
  if (original) {
    return new Response(new Uint8Array(original.data), {
      headers: {
        "Content-Type": original.mimeType || "application/octet-stream",
        "Content-Disposition": contentDisposition(
          original.fileName,
          `file-${file.id.slice(0, 8)}`,
        ),
        "Content-Length": String(original.data.length),
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return new Response(file.projectJson, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": contentDisposition(
        `${file.title || "project"}.json`,
        `project-${file.id.slice(0, 8)}.json`,
      ),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
