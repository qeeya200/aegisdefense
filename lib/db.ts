import "server-only";

import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

/**
 * Server-only SQLite store.
 *
 * The database is an embedded file so the project stays self-contained on
 * Windows. Every query is scoped by `user_id` at the call site, which gives the
 * data-isolation guarantee requested by the account system.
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
  sms: true,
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

export interface GlobalSettings {
  ai: AiSettings;
  sms: SmsSettings;
  features: FeatureSettings;
  guest: GuestSettings;
  defense: DefenseSettings;
  smsGuard: SmsGuardSettings;
}

const SCHEMA_VERSION = 2;

const globalForDb = globalThis as unknown as {
  __vetrumDb?: Database.Database;
};

function databasePath(): string {
  const configured = process.env.VETRUM_DB_PATH?.trim();
  if (configured) return configured;
  return path.join(process.cwd(), "data", "vetrum.db");
}

function migrate(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      phone TEXT NOT NULL UNIQUE,
      nickname TEXT,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS sms_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      consumed INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_sms_phone ON sms_codes(phone, id);

    CREATE TABLE IF NOT EXISTS login_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      login_at TEXT NOT NULL,
      ip TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_login_records_user ON login_records(user_id, id DESC);

    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      domain TEXT NOT NULL DEFAULT '',
      project_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_files_user ON files(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS file_originals (
      file_id TEXT PRIMARY KEY REFERENCES files(id) ON DELETE CASCADE,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT '',
      size INTEGER NOT NULL DEFAULT 0,
      data BLOB NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      file_id TEXT,
      title TEXT NOT NULL,
      score INTEGER NOT NULL,
      verdict TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_reports_user ON reports(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS defense_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      file_id TEXT,
      title TEXT NOT NULL,
      messages_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_logs_user ON defense_logs(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS judges (
      id TEXT PRIMARY KEY,
      creator_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      avatar TEXT,
      bio TEXT NOT NULL DEFAULT '',
      tags_json TEXT NOT NULL DEFAULT '[]',
      aggressiveness INTEGER NOT NULL DEFAULT 3,
      style TEXT NOT NULL DEFAULT 'sharp',
      criteria TEXT NOT NULL DEFAULT '',
      focus_metrics TEXT NOT NULL DEFAULT '',
      test_triggers TEXT NOT NULL DEFAULT '',
      is_shared INTEGER NOT NULL DEFAULT 0,
      usage_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_judges_creator ON judges(creator_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_judges_shared ON judges(is_shared, usage_count DESC);

    CREATE TABLE IF NOT EXISTS judge_files (
      id TEXT PRIMARY KEY,
      judge_id TEXT NOT NULL REFERENCES judges(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT '',
      size INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'indexed',
      content TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_judge_files_judge ON judge_files(judge_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS judge_usage (
      judge_id TEXT PRIMARY KEY,
      usage_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Additive migrations for existing installations.
  const userColumns = db.prepare("PRAGMA table_info(users)").all() as Array<{
    name: string;
  }>;
  if (!userColumns.some((column) => column.name === "avatar")) {
    db.exec("ALTER TABLE users ADD COLUMN avatar TEXT");
  }
  if (!userColumns.some((column) => column.name === "last_seen_at")) {
    db.exec("ALTER TABLE users ADD COLUMN last_seen_at TEXT");
  }
  if (!userColumns.some((column) => column.name === "presence")) {
    db.exec("ALTER TABLE users ADD COLUMN presence TEXT");
  }
  if (!userColumns.some((column) => column.name === "disabled")) {
    db.exec("ALTER TABLE users ADD COLUMN disabled INTEGER NOT NULL DEFAULT 0");
  }

  db.pragma(`user_version = ${SCHEMA_VERSION}`);
}

/**
 * Long-running dev servers keep the same SQLite connection across hot reloads,
 * so schema upgrades must also run for an already-open database.
 */
function ensureSchema(db: Database.Database): void {
  const version = db.pragma("user_version", { simple: true }) as number;
  if (version >= SCHEMA_VERSION) return;
  migrate(db);
}

export function getDb(): Database.Database {
  if (globalForDb.__vetrumDb) {
    ensureSchema(globalForDb.__vetrumDb);
    return globalForDb.__vetrumDb;
  }

  const file = databasePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);

  globalForDb.__vetrumDb = db;
  return db;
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

function mergeSettings(value: unknown): GlobalSettings {
  const source = isRecord(value) ? value : {};
  const ai = isRecord(source.ai) ? source.ai : {};
  const sms = isRecord(source.sms) ? source.sms : {};
  const features = isRecord(source.features) ? source.features : {};
  const guest = isRecord(source.guest) ? source.guest : {};
  const defense = isRecord(source.defense) ? source.defense : {};
  const smsGuard = isRecord(source.smsGuard) ? source.smsGuard : {};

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
  };
}

const SETTINGS_KEY = "global";

export function getGlobalSettings(): GlobalSettings {
  const row = getDb()
    .prepare("SELECT value FROM settings WHERE key = ?")
    .get(SETTINGS_KEY) as { value: string } | undefined;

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
}

export function saveGlobalSettings(patch: SettingsPatch): GlobalSettings {
  const current = getGlobalSettings();
  const next: GlobalSettings = {
    ai: { ...current.ai, ...(patch.ai ?? {}) },
    sms: { ...current.sms, ...(patch.sms ?? {}) },
    features: { ...current.features, ...(patch.features ?? {}) },
    guest: { ...current.guest, ...(patch.guest ?? {}) },
    defense: { ...current.defense, ...(patch.defense ?? {}) },
    smsGuard: { ...current.smsGuard, ...(patch.smsGuard ?? {}) },
  };
  const sanitized = mergeSettings(next);

  getDb()
    .prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run(SETTINGS_KEY, JSON.stringify(sanitized));

  return sanitized;
}

/** Settings payload safe to return to the admin UI (secrets are masked). */
export function getAdminSettingsView(): {
  ai: AiSettings & { apiKeySet: boolean };
  sms: SmsSettings & {
    accessKeySecretSet: boolean;
    configured: boolean;
  };
  features: FeatureSettings;
  guest: GuestSettings;
  defense: DefenseSettings;
  smsGuard: SmsGuardSettings;
} {
  const settings = getGlobalSettings();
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
  };
}
