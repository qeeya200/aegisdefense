import { getSessionUser, listLoginRecords } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/auth/logins — the signed-in account's recent sign-ins. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Sign in to view login records.",
        },
      },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(
    { logins: await listLoginRecords(user.id) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
