import { getSessionUser } from "@/lib/auth";
import { listPlaza } from "@/lib/judges-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/judges/plaza — shared judges from other creators. */
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: {
          code: "GUEST_FORBIDDEN",
          message: "Sign in to browse the judge plaza.",
        },
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const url = new URL(request.url);
  const query = url.searchParams.get("query") ?? "";
  const tag = url.searchParams.get("tag");

  return Response.json(
    { judges: await listPlaza(user.id, query, tag) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
