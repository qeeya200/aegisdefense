import { getSessionUser } from "@/lib/auth";
import { createReport, listReports } from "@/lib/cloud";
import type { StoredDefenseReport } from "@/lib/report-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PAYLOAD_CHARS = 5_000_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unauthorized() {
  return Response.json(
    { error: { code: "UNAUTHORIZED", message: "Sign in to use cloud reports." } },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );
}

function isStoredReport(value: unknown): value is StoredDefenseReport {
  if (!isRecord(value) || !isRecord(value.report) || !isRecord(value.project)) {
    return false;
  }

  const report = value.report;
  return (
    typeof report.overallScore === "number" &&
    typeof report.verdict === "string" &&
    Array.isArray(report.dimensions) &&
    Array.isArray(report.vulnerabilities) &&
    typeof value.project.title === "string" &&
    typeof value.savedAt === "string"
  );
}

/** GET /api/reports — cloud history for the signed-in account. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  return Response.json(
    { reports: await listReports(user.id) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** POST /api/reports — archives a generated report with its transcript. */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_PAYLOAD_CHARS * 1.2) {
    return Response.json(
      { error: { code: "PAYLOAD_TOO_LARGE", message: "This report is too large to archive." } },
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

  if (JSON.stringify(body ?? null).length > MAX_PAYLOAD_CHARS) {
    return Response.json(
      { error: { code: "PAYLOAD_TOO_LARGE", message: "This report is too large to archive." } },
      { status: 413, headers: { "Cache-Control": "no-store" } },
    );
  }

  const payload = isRecord(body) ? body.payload : null;
  if (!isStoredReport(payload)) {
    return Response.json(
      { error: { code: "INVALID_REPORT", message: "A generated report payload is required." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const fileId =
    typeof body === "object" &&
    body !== null &&
    typeof (body as { fileId?: unknown }).fileId === "string"
      ? (body as { fileId: string }).fileId
      : null;

  const report = await createReport(user.id, payload, fileId);
  return Response.json(
    { report },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
