import { getSessionUser, isAdmin } from "@/lib/auth";
import {
  getAdminSettingsView,
  saveGlobalSettings,
  type SettingsPatch,
} from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function forbidden() {
  return Response.json(
    { error: { code: "FORBIDDEN", message: "Administrator privileges are required." } },
    { status: 403, headers: { "Cache-Control": "no-store" } },
  );
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

/** GET /api/admin/settings — masked global configuration. */
export async function GET() {
  const user = await getSessionUser();
  if (!isAdmin(user)) return forbidden();

  return Response.json(
    { settings: await getAdminSettingsView() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** PUT /api/admin/settings — updates AI model parameters or SMS credentials. */
export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!isAdmin(user)) return forbidden();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!isRecord(body)) {
    return Response.json(
      { error: { code: "INVALID_BODY", message: "Request body must be an object." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const patch: SettingsPatch = {};
  if (isRecord(body.ai)) {
    const ai: SettingsPatch["ai"] = {};
    const apiKey = readString(body.ai.apiKey);
    const model = readString(body.ai.model);
    const baseUrl = readString(body.ai.baseUrl);
    const temperature = body.ai.temperature;
    const maxTokens = body.ai.maxTokens;

    // The UI sends the masked sentinel; never overwrite the stored key then.
    if (apiKey !== undefined && apiKey !== "••••••••") {
      ai.apiKey = apiKey.trim();
    }
    if (model !== undefined) ai.model = model.slice(0, 120);
    if (baseUrl !== undefined) ai.baseUrl = baseUrl.slice(0, 300);
    if (typeof temperature === "number" && Number.isFinite(temperature)) {
      ai.temperature = temperature;
    }
    if (typeof maxTokens === "number" && Number.isFinite(maxTokens)) {
      ai.maxTokens = maxTokens;
    }
    patch.ai = ai;
  }

  if (isRecord(body.sms)) {
    const sms: SettingsPatch["sms"] = {};
    for (const key of [
      "accessKeyId",
      "signName",
      "templateCode",
      "templateParam",
    ] as const) {
      const value = readString(body.sms[key]);
      if (value !== undefined) sms[key] = value.trim().slice(0, 500);
    }

    if (sms.templateParam !== undefined) {
      try {
        const parsed: unknown = JSON.parse(sms.templateParam);
        if (
          typeof parsed !== "object" ||
          parsed === null ||
          Array.isArray(parsed)
        ) {
          throw new Error("not an object");
        }
      } catch {
        return Response.json(
          {
            error: {
              code: "INVALID_TEMPLATE_PARAM",
              message:
              "Template parameters must be a JSON object, e.g. {\"code\":\"##code##\",\"min\":\"5\"}.",
            },
          },
          { status: 400, headers: { "Cache-Control": "no-store" } },
        );
      }
    }

    const secret = readString(body.sms.accessKeySecret);
    // The UI sends the masked sentinel; never overwrite the stored secret then.
    if (secret !== undefined && secret !== "••••••••") {
      sms.accessKeySecret = secret.trim();
    }
    patch.sms = sms;
  }

  if (isRecord(body.features)) {
    const features: SettingsPatch["features"] = {};
    if (typeof body.features.ai === "boolean") {
      features.ai = body.features.ai;
    }
    if (typeof body.features.sms === "boolean") {
      features.sms = body.features.sms;
    }
    patch.features = features;
  }

  if (isRecord(body.guest)) {
    const guest: SettingsPatch["guest"] = {};
    if (
      typeof body.guest.turnLimit === "number" &&
      Number.isFinite(body.guest.turnLimit)
    ) {
      guest.turnLimit = body.guest.turnLimit;
    }
    if (
      typeof body.guest.windowHours === "number" &&
      Number.isFinite(body.guest.windowHours)
    ) {
      guest.windowHours = body.guest.windowHours;
    }
    patch.guest = guest;
  }

  if (isRecord(body.defense)) {
    const defense: SettingsPatch["defense"] = {};
    if (
      typeof body.defense.minDialogueChars === "number" &&
      Number.isFinite(body.defense.minDialogueChars)
    ) {
      defense.minDialogueChars = body.defense.minDialogueChars;
    }
    patch.defense = defense;
  }

  if (isRecord(body.smsGuard)) {
    const smsGuard: SettingsPatch["smsGuard"] = {};
    if (typeof body.smsGuard.whitelistEnabled === "boolean") {
      smsGuard.whitelistEnabled = body.smsGuard.whitelistEnabled;
    }
    if (Array.isArray(body.smsGuard.whitelist)) {
      smsGuard.whitelist = body.smsGuard.whitelist.filter(
        (entry): entry is string => typeof entry === "string",
      );
    }
    patch.smsGuard = smsGuard;
  }

  if (isRecord(body.judge) && Array.isArray(body.judge.tags)) {
    patch.judge = {
      tags: body.judge.tags.filter(isRecord).map((tag) => ({
        value: typeof tag.value === "string" ? tag.value : "",
        zh: typeof tag.zh === "string" ? tag.zh : "",
        en: typeof tag.en === "string" ? tag.en : "",
      })),
    };
  }

  if (isRecord(body.video)) {
    const video: SettingsPatch["video"] = {};
    for (const key of ["url", "processUrl"] as const) {
      const value = readString(body.video[key]);
      if (value === undefined) continue;
      const trimmed = value.trim().slice(0, 1_000);
      if (trimmed && !/^https?:\/\/\S+$/i.test(trimmed)) {
        return Response.json(
          {
            error: {
              code: "INVALID_VIDEO_URL",
              message: "Video URL must start with http:// or https://.",
            },
          },
          { status: 400, headers: { "Cache-Control": "no-store" } },
        );
      }
      video[key] = trimmed;
    }
    patch.video = video;
  }

  await saveGlobalSettings(patch);

  return Response.json(
    { settings: await getAdminSettingsView() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
