import { getSessionUser } from "@/lib/auth";
import {
  importSharedJudge,
  JudgeError,
} from "@/lib/judges-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: { id: string };
}

/** POST /api/judges/[id]/import — clone a plaza judge into my collection. */
export async function POST(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: {
          code: "GUEST_FORBIDDEN",
          message: "Sign in to import judges from the plaza.",
        },
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const judge = await importSharedJudge(user.id, params.id);
    return Response.json(
      { ok: true, judge },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof JudgeError) {
      return Response.json(
        { error: { code: error.code, message: error.message } },
        { status: error.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("[judges] import failed", error);
    return Response.json(
      { error: { code: "IMPORT_FAILED", message: "Could not import the judge." } },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
