import "server-only";

import pg from "pg";

import { DEFAULT_JUDGE_TAG_OPTIONS, type JudgeTagOption } from "@/lib/judges";

/**
 * Server-only PostgreSQL store (Netlify Database).
 *
 * The connection string is injected as `NETLIFY_DB_URL` by the Netlify runtime
 * and by the local emulator started in `scripts/dev.mjs`. Every query is scoped
 * by `user_id` at the call site, which gives the data-isolation guarantee
 * requested by the account system.
 */

const DEFAULT_AI_SETTINGS = {
  apiKey: "",
  model: "deepseek-flash",
  baseUrl: "https://api.deepseek.com",
  temperature: 0.65,
  maxTokens: 700,
};

const DEFAULT_SMS_SETTINGS = {
  accessKeyId: "",
  accessKeySecret: "",
  signName: "",
  templateCode: "100001",
  templateParam: '{"code":"##code##","min":"5"}',
};

const DEFAULT_FEATURE_SETTINGS = {
  ai: true,
  sms: false,
};

const DEFAULT_VIDEO_SETTINGS = {
  url: "",
  processUrl: "",
};

const DEFAULT_GUEST_SETTINGS = {
  turnLimit: 5,
  windowHours: 12,
};

const DEFAULT_DEFENSE_SETTINGS = {
  minDialogueChars: 120,
};

const DEFAULT_SMS_GUARD_SETTINGS = {
  whitelistEnabled: false,
  whitelist: [] as string[],
};

/** Default judge domains mirror the code-defined list in `lib/judges.ts`. */
const DEFAULT_JUDGE_SETTINGS = {
  tags: DEFAULT_JUDGE_TAG_OPTIONS.map((tag) => ({ ...tag })),
};

export interface AiSettings {
  apiKey: string;
  model: string;
  baseUrl: string;
  temperature: number;
  maxTokens: number;
}

export interface SmsSettings {
  accessKeyId: string;
  accessKeySecret: string;
  signName: string;
  templateCode: string;
  templateParam: string;
}

export interface FeatureSettings {
  ai: boolean;
  sms: boolean;
}

export interface GuestSettings {
  /** Maximum defense turns a visitor may consume; 0 blocks visitors entirely. */
  turnLimit: number;
  /** How long the visitor quota lasts before it resets. */
  windowHours: number;
}

export interface DefenseSettings {
  /** Minimum transcript characters before a report may be compiled. */
  minDialogueChars: number;
}

export interface SmsGuardSettings {
  /** When true, only allowlisted phone numbers may request a code. */
  whitelistEnabled: boolean;
  /** Normalized mainland-China mobile numbers. */
  whitelist: string[];
}

export interface JudgeSettings {
  /** Bilingual domain tags selectable when creating a judge. */
  tags: JudgeTagOption[];
}

export interface VideoSettings {
  /** Demo playback URL configured by an administrator; empty hides the player. */
  url: string;
  /** AI collaboration replay URL; empty shows the unconfigured state. */
  processUrl: string;
}

export interface GlobalSettings {
  ai: AiSettings;
  sms: SmsSettings;
  features: FeatureSettings;
  guest: GuestSettings;
  defense: DefenseSettings;
  smsGuard: SmsGuardSettings;
  judge: JudgeSettings;
  video: VideoSettings;
}

type Row = pg.QueryResultRow;

interface Queryable {
  query: <T extends Row>(text: string, values: unknown[]) => Promise<pg.QueryResult<T>>;
}

const globalForDb = globalThis as unknown as {
  __vetrumPool?: pg.Pool;
};

function connectionString(): string {
  const configured = process.env.NETLIFY_DB_URL?.trim();
  if (!configured) {
    throw new Error(
      "NETLIFY_DB_URL is not configured. Run `npm run dev` for the local database or deploy on Netlify.",
    );
  }
  return configured;
}

export function getPool(): pg.Pool {
  if (!globalForDb.__vetrumPool) {
    globalForDb.__vetrumPool = new pg.Pool({
      connectionString: connectionString(),
      max: 5,
    });
  }
  return globalForDb.__vetrumPool;
}

/**
 * Converts the familiar `?` placeholders to PostgreSQL's `$1..$n` form while
 * leaving question marks inside single-quoted string literals untouched.
 */
export function toPgPlaceholders(sql: string): string {
  let index = 0;
  let quoted = false;
  let output = "";

  for (const char of sql) {
    if (char === "'") {
      quoted = !quoted;
      output += char;
      continue;
    }
    if (char === "?" && !quoted) {
      index += 1;
      output += `$${index}`;
      continue;
    }
    output += char;
  }

  return output;
}

async function select<T extends Row>(
  db: Queryable,
  sql: string,
  params: unknown[],
): Promise<T[]> {
  const result = await db.query<T>(toPgPlaceholders(sql), params);
  return result.rows;
}

async function mutate(
  db: Queryable,
  sql: string,
  params: unknown[],
): Promise<number> {
  const result = await db.query(toPgPlaceholders(sql), params);
  return result.rowCount ?? 0;
}

export async function query<T extends Row = Row>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  return select<T>(getPool(), sql, params);
}

export async function queryOne<T extends Row = Row>(
  sql: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function execute(
  sql: string,
  params: unknown[] = [],
): Promise<number> {
  return mutate(getPool(), sql, params);
}

export interface DbTransaction {
  query: (sql: string, params?: unknown[]) => Promise<Row[]>;
  queryOne: (sql: string, params?: unknown[]) => Promise<Row | null>;
  execute: (sql: string, params?: unknown[]) => Promise<number>;
}

/** Runs `fn` inside BEGIN/COMMIT so multi-statement writes stay atomic. */
export async function withTransaction<T>(
  fn: (tx: DbTransaction) => Promise<T>,
): Promise<T> {
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    const tx: DbTransaction = {
      query: (sql, params = []) => select(client, sql, params),
      queryOne: async (sql, params = []) => {
        const rows = await select(client, sql, params);
        return rows[0] ?? null;
      },
      execute: (sql, params = []) => mutate(client, sql, params),
    };

    const result = await fn(tx);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function readPhoneWhitelist(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const seen = new Set<string>();
  for (const entry of value) {
    if (typeof entry !== "string") continue;
    const digits = entry
      .replace(/[\s-]/g, "")
      .replace(/^\+?86/, "")
      .trim();
    if (/^1[3-9]\d{9}$/.test(digits)) seen.add(digits);
    if (seen.size >= 500) break;
  }
  return [...seen];
}

function readTagOptions(value: unknown): JudgeTagOption[] {
  if (!Array.isArray(value)) {
    return DEFAULT_JUDGE_SETTINGS.tags.map((tag) => ({ ...tag }));
  }

  const seen = new Set<string>();
  const options: JudgeTagOption[] = [];
  for (const entry of value) {
    const normalized = normalizeTagOption(entry);
    if (!normalized || seen.has(normalized.value)) continue;
    seen.add(normalized.value);
    options.push(normalized);
    if (options.length >= 40) break;
  }
  return options;
}

function normalizeTagOption(entry: unknown): JudgeTagOption | null {
  // Legacy settings stored plain tag keys instead of bilingual objects.
  if (typeof entry === "string") {
    const tag = entry.trim().slice(0, 24);
    if (!tag) return null;
    const preset = DEFAULT_JUDGE_TAG_OPTIONS.find(
      (option) => option.value === tag,
    );
    return preset ? { ...preset } : { value: tag, zh: tag, en: tag };
  }

  if (typeof entry !== "object" || entry === null) return null;
  const record = entry as Record<string, unknown>;
  const value =
    typeof record.value === "string" ? record.value.trim().slice(0, 48) : "";
  const zh = typeof record.zh === "string" ? record.zh.trim().slice(0, 24) : "";
  const en = typeof record.en === "string" ? record.en.trim().slice(0, 24) : "";
  if (!value && !zh && !en) return null;

  return {
    value: value || zh || en,
    zh: zh || en || value,
    en: en || zh || value,
  };
}

function mergeSettings(value: unknown): GlobalSettings {
  const source = isRecord(value) ? value : {};
  const ai = isRecord(source.ai) ? source.ai : {};
  const sms = isRecord(source.sms) ? source.sms : {};
  const features = isRecord(source.features) ? source.features : {};
  const guest = isRecord(source.guest) ? source.guest : {};
  const defense = isRecord(source.defense) ? source.defense : {};
  const smsGuard = isRecord(source.smsGuard) ? source.smsGuard : {};
  const judge = isRecord(source.judge) ? source.judge : {};
  const video = isRecord(source.video) ? source.video : {};

  return {
    ai: {
      apiKey: readString(ai.apiKey, DEFAULT_AI_SETTINGS.apiKey).trim(),
      model: readString(ai.model, DEFAULT_AI_SETTINGS.model).trim(),
      baseUrl: readString(ai.baseUrl, DEFAULT_AI_SETTINGS.baseUrl).trim(),
      temperature: clamp(
        typeof ai.temperature === "number"
          ? ai.temperature
          : DEFAULT_AI_SETTINGS.temperature,
        0,
        2,
      ),
      maxTokens: Math.round(
        clamp(
          typeof ai.maxTokens === "number"
            ? ai.maxTokens
            : DEFAULT_AI_SETTINGS.maxTokens,
          128,
          8_000,
        ),
      ),
    },
    sms: {
      accessKeyId: readString(sms.accessKeyId, "").trim(),
      accessKeySecret: readString(sms.accessKeySecret, "").trim(),
      signName: readString(sms.signName, "").trim(),
      templateCode:
        readString(sms.templateCode, DEFAULT_SMS_SETTINGS.templateCode).trim() ||
        DEFAULT_SMS_SETTINGS.templateCode,
      templateParam: readString(
        sms.templateParam,
        DEFAULT_SMS_SETTINGS.templateParam,
      ).trim(),
    },
    features: {
      ai:
        typeof features.ai === "boolean"
          ? features.ai
          : DEFAULT_FEATURE_SETTINGS.ai,
      sms:
        typeof features.sms === "boolean"
          ? features.sms
          : DEFAULT_FEATURE_SETTINGS.sms,
    },
    guest: {
      turnLimit: Math.round(
        clamp(
          typeof guest.turnLimit === "number"
            ? guest.turnLimit
            : DEFAULT_GUEST_SETTINGS.turnLimit,
          0,
          100,
        ),
      ),
      windowHours: Math.round(
        clamp(
          typeof guest.windowHours === "number"
            ? guest.windowHours
            : DEFAULT_GUEST_SETTINGS.windowHours,
          1,
          168,
        ),
      ),
    },
    defense: {
      minDialogueChars: Math.round(
        clamp(
          typeof defense.minDialogueChars === "number"
            ? defense.minDialogueChars
            : DEFAULT_DEFENSE_SETTINGS.minDialogueChars,
          0,
          20_000,
        ),
      ),
    },
    smsGuard: {
      whitelistEnabled:
        typeof smsGuard.whitelistEnabled === "boolean"
          ? smsGuard.whitelistEnabled
          : DEFAULT_SMS_GUARD_SETTINGS.whitelistEnabled,
      whitelist: readPhoneWhitelist(smsGuard.whitelist),
    },
    judge: {
      tags: readTagOptions(judge.tags),
    },
    video: {
      url: readString(video.url, DEFAULT_VIDEO_SETTINGS.url)
        .trim()
        .slice(0, 1_000),
      processUrl: readString(
        video.processUrl,
        DEFAULT_VIDEO_SETTINGS.processUrl,
      )
        .trim()
        .slice(0, 1_000),
    },
  };
}

const SETTINGS_KEY = "global";

export async function getGlobalSettings(): Promise<GlobalSettings> {
  const row = await queryOne<{ value: string }>(
    "SELECT value FROM settings WHERE key = ?",
    [SETTINGS_KEY],
  );

  if (!row) return mergeSettings({});

  try {
    return mergeSettings(JSON.parse(row.value));
  } catch {
    return mergeSettings({});
  }
}

export interface SettingsPatch {
  ai?: Partial<AiSettings>;
  sms?: Partial<SmsSettings>;
  features?: Partial<FeatureSettings>;
  guest?: Partial<GuestSettings>;
  defense?: Partial<DefenseSettings>;
  smsGuard?: Partial<SmsGuardSettings>;
  judge?: Partial<JudgeSettings>;
  video?: Partial<VideoSettings>;
}

export async function saveGlobalSettings(
  patch: SettingsPatch,
): Promise<GlobalSettings> {
  const current = await getGlobalSettings();
  const next: GlobalSettings = {
    ai: { ...current.ai, ...(patch.ai ?? {}) },
    sms: { ...current.sms, ...(patch.sms ?? {}) },
    features: { ...current.features, ...(patch.features ?? {}) },
    guest: { ...current.guest, ...(patch.guest ?? {}) },
    defense: { ...current.defense, ...(patch.defense ?? {}) },
    smsGuard: { ...current.smsGuard, ...(patch.smsGuard ?? {}) },
    judge: { ...current.judge, ...(patch.judge ?? {}) },
    video: { ...current.video, ...(patch.video ?? {}) },
  };
  const sanitized = mergeSettings(next);

  await execute(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    [SETTINGS_KEY, JSON.stringify(sanitized)],
  );

  return sanitized;
}

/** Settings payload safe to return to the admin UI (secrets are masked). */
export async function getAdminSettingsView(): Promise<{
  ai: AiSettings & { apiKeySet: boolean };
  sms: SmsSettings & {
    accessKeySecretSet: boolean;
    configured: boolean;
  };
  features: FeatureSettings;
  guest: GuestSettings;
  defense: DefenseSettings;
  smsGuard: SmsGuardSettings;
  judge: JudgeSettings;
  video: VideoSettings;
}> {
  const settings = await getGlobalSettings();
  const secretSet = settings.sms.accessKeySecret.length > 0;
  const aiKeySet = settings.ai.apiKey.length > 0;

  return {
    ai: {
      ...settings.ai,
      apiKey: aiKeySet ? "••••••••" : "",
      apiKeySet: aiKeySet,
    },
    sms: {
      ...settings.sms,
      accessKeySecret: secretSet ? "••••••••" : "",
      accessKeySecretSet: secretSet,
      configured: Boolean(
        settings.sms.accessKeyId &&
          settings.sms.accessKeySecret &&
          settings.sms.signName &&
          settings.sms.templateCode,
      ),
    },
    features: settings.features,
    guest: settings.guest,
    defense: settings.defense,
    smsGuard: settings.smsGuard,
    judge: settings.judge,
    video: settings.video,
  };
}
