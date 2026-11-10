import { getSessionUser, isAdmin } from "@/lib/auth";
import { getFileExport } from "@/lib/cloud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: { id: string };
}

/** GET /api/admin/files/:id/download — administrator export of an upload. */
export async function GET(_request: Request, { params }: RouteContext) {
  const admin = getSessionUser();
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

  const file = getFileExport(params.id);
  if (!file) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "File not found." } },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  const safeTitle =
    file.title
      .replace(/[\\/:*?"<>|\r\n]+/g, "_")
      .trim()
      .slice(0, 80) || "project";
  const asciiName = `project-${file.id.slice(0, 8)}.json`;
  const encodedName = `${encodeURIComponent(safeTitle)}.json`;

  return new Response(file.projectJson, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
