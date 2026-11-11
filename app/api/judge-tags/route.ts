import { getGlobalSettings } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/judge-tags — public list of judge domain tags configured by admins. */
export async function GET() {
  const settings = await getGlobalSettings();

  return Response.json(
    { tags: settings.judge.tags },
    { headers: { "Cache-Control": "no-store" } },
  );
}
