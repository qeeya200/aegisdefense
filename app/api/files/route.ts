import { getSessionUser } from "@/lib/auth";
import { createFile, listFiles } from "@/lib/cloud";
import type { DefenseProject } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PROJECT_CHARS = 900_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unauthorized() {
  return Response.json(
    { error: { code: "UNAUTHORIZED", message: "Sign in to use cloud storage." } },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );
}

function isProject(value: unknown): value is DefenseProject {
  if (!isRecord(value) || !isRecord(value.profile) || !isRecord(value.document)) {
    return false;
  }
  return (
    typeof value.profile.title === "string" &&
    typeof value.profile.domain === "string" &&
    typeof value.document.content === "string" &&
    Array.isArray(value.document.chunks)
  );
}

/** GET /api/files — the signed-in user's uploaded dossiers. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  return Response.json(
    { files: await listFiles(user.id) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** POST /api/files — persists the parsed project of a signed-in user. */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_PROJECT_CHARS * 1.2) {
    return Response.json(
      { error: { code: "PROJECT_TOO_LARGE", message: "This dossier is too large to archive." } },
      { status: 413, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const project = isRecord(body) ? body.project : null;
  if (!isProject(project)) {
    return Response.json(
      { error: { code: "INVALID_PROJECT", message: "A parsed dossier is required." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (JSON.stringify(project).length > MAX_PROJECT_CHARS) {
    return Response.json(
      { error: { code: "PROJECT_TOO_LARGE", message: "This dossier is too large to archive." } },
      { status: 413, headers: { "Cache-Control": "no-store" } },
    );
  }

  const file = await createFile(user.id, project);
  return Response.json(
    { file },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
