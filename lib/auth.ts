import "server-only";

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, getGlobalSettings } from "@/lib/db";
import type { OnlineStatus } from "@/types";

/**
 * Cookie session + guest accounting.
 *
 * Sessions live in SQLite and only a SHA-256 hash of the cookie token is stored,
 * so a leaked database cannot be replayed as a valid browser session.
 */

export const SESSION_COOKIE = "vetrum_session";
export const GUEST_COOKIE = "vetrum_guest_turns";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** Presence thresholds: a heartbeat within 2 minutes means online. */
export const PRESENCE_ONLINE_MS = 2 * 60 * 1000;
export const PRESENCE_AWAY_MS = 10 * 60 * 1000;

export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  phone: string;
  nickname: string | null;
  role: UserRole;
  avatar: string | null;
  status: OnlineStatus;
  lastSeenAt: string | null;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AuthContext {
  authenticated: boolean;
  user: AuthUser | null;
  guest: {
    turnsUsed: number;
    limit: number;
  };
  limits: {
    minDialogueChars: number;
  };
}

interface UserRow {
  id: string;
  phone: string;
  nickname: string | null;
  role: string;
  avatar: string | null;
  last_seen_at: string | null;
  presence: string | null;
  disabled: number;
  created_at: string;
  last_login_at: string | null;
}

export function computePresence(
  lastSeenAt: string | null,
  presence: string | null,
): OnlineStatus {
  if (!lastSeenAt) return "offline";

  const seenAt = Date.parse(lastSeenAt);
  if (!Number.isFinite(seenAt)) return "offline";

  const age = Math.max(0, Date.now() - seenAt);
  if (age > PRESENCE_AWAY_MS) return "offline";
  // "away" is explicit: a hidden tab keeps sending away heartbeats. A stale
  // timestamp without that flag means the browser stopped reporting, so the
  // account is treated as offline rather than lingering as away.
  if (presence === "away") return "away";
  return age <= PRESENCE_ONLINE_MS ? "online" : "offline";
}

function toAuthUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    phone: row.phone,
    nickname: row.nickname,
    role: row.role === "admin" ? "admin" : "user",
    avatar: row.avatar,
    status: computePresence(row.last_seen_at, row.presence),
    lastSeenAt: row.last_seen_at,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

export function normalizePhone(input: string): string | null {
  const compact = input.replace(/[\s-]/g, "").trim();
  const digits = compact.replace(/^\+?86/, "");

  if (!/^1[3-9]\d{9}$/.test(digits)) return null;
  return digits;
}

export function isValidMainlandPhone(input: string): boolean {
  return normalizePhone(input) !== null;
}

export function maskPhone(phone: string): string {
  if (phone.length !== 11) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(7)}`;
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function isAdminPhone(phone: string): boolean {
  const configured = process.env.VETRUM_ADMIN_PHONES?.split(",") ?? [];
  return configured.some((entry) => normalizePhone(entry) === phone);
}

function setSessionCookie(token: string, expiresAt: Date): void {
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export function createSession(userId: string): Date {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(
    new Date().toISOString(),
  );
  db.prepare(
    "INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
  ).run(
    hashToken(token),
    userId,
    new Date().toISOString(),
    expiresAt.toISOString(),
  );

  setSessionCookie(token, expiresAt);
  return expiresAt;
}

export function getSessionUser(): AuthUser | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = getDb()
    .prepare(
      `SELECT u.id, u.phone, u.nickname, u.role, u.avatar, u.last_seen_at, u.presence,
              u.disabled, u.created_at, u.last_login_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?
       LIMIT 1`,
    )
    .get(hashToken(token), new Date().toISOString()) as UserRow | undefined;

  if (!row) return null;

  // A disabled account loses every active session immediately.
  if (row.disabled === 1) {
    getDb().prepare("DELETE FROM sessions WHERE user_id = ?").run(row.id);
    return null;
  }

  return toAuthUser(row);
}

/** Used by the SMS sign-in flow before a session is created. */
export function isUserDisabledByPhone(phone: string): boolean {
  const row = getDb()
    .prepare("SELECT disabled FROM users WHERE phone = ? LIMIT 1")
    .get(phone) as { disabled: number } | undefined;
  return row?.disabled === 1;
}

export function getGuestTurnsUsed(): number {
  const raw = cookies().get(GUEST_COOKIE)?.value;
  const parsed = Number.parseInt(raw ?? "0", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function getGuestTurnLimit(): number {
  return getGlobalSettings().guest.turnLimit;
}

export function setGuestTurnsUsed(turns: number): void {
  cookies().set(GUEST_COOKIE, String(Math.max(0, turns)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: getGlobalSettings().guest.windowHours * 60 * 60,
  });
}

export function getAuthContext(): AuthContext {
  const user = getSessionUser();
  const turnsUsed = getGuestTurnsUsed();
  const settings = getGlobalSettings();

  return {
    authenticated: Boolean(user),
    user,
    guest: { turnsUsed, limit: settings.guest.turnLimit },
    limits: { minDialogueChars: settings.defense.minDialogueChars },
  };
}

export function clearSession(): void {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) {
    const db = getDb();
    const row = db
      .prepare(
        `SELECT u.id FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ?
         LIMIT 1`,
      )
      .get(hashToken(token)) as { id: string } | undefined;

    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(
      hashToken(token),
    );
    if (row) markUserOffline(row.id);
  }
  cookies().delete(SESSION_COOKIE);
}

/** Clears presence immediately (explicit sign-out or a closing browser tab). */
export function markUserOffline(userId: string): void {
  getDb()
    .prepare("UPDATE users SET last_seen_at = NULL, presence = NULL WHERE id = ?")
    .run(userId);
}

/** Records activity for presence; `away` reflects a hidden/idle browser tab. */
export function touchUserPresence(userId: string, away = false): string {
  const now = new Date().toISOString();
  getDb()
    .prepare(
      "UPDATE users SET last_seen_at = ?, presence = ? WHERE id = ?",
    )
    .run(now, away ? "away" : null, userId);
  return now;
}

export function touchUserLogin(userId: string): void {
  touchUserPresence(userId);
  getDb()
    .prepare("UPDATE users SET last_login_at = ? WHERE id = ?")
    .run(new Date().toISOString(), userId);
}

export interface LoginRecord {
  id: number;
  loginAt: string;
  ip: string;
  userAgent: string;
}

/** Appends an audit row for a completed sign-in. */
export function recordLogin(
  userId: string,
  meta: { ip?: string | null; userAgent?: string | null } = {},
): void {
  getDb()
    .prepare(
      "INSERT INTO login_records (user_id, login_at, ip, user_agent) VALUES (?, ?, ?, ?)",
    )
    .run(
      userId,
      new Date().toISOString(),
      (meta.ip ?? "").trim().slice(0, 64),
      (meta.userAgent ?? "").trim().slice(0, 300),
    );
}

/** Most recent sign-ins for one account, newest first. */
export function listLoginRecords(userId: string, limit = 50): LoginRecord[] {
  const capped = Math.min(200, Math.max(1, Math.round(limit)));
  const rows = getDb()
    .prepare(
      `SELECT id, login_at, ip, user_agent FROM login_records
       WHERE user_id = ? ORDER BY id DESC LIMIT ?`,
    )
    .all(userId, capped) as Array<{
    id: number;
    login_at: string;
    ip: string;
    user_agent: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    loginAt: row.login_at,
    ip: row.ip,
    userAgent: row.user_agent,
  }));
}

/**
 * Finds or creates the user behind a verified phone number. The first account
 * and any number listed in `VETRUM_ADMIN_PHONES` become administrators.
 */
export function ensureUser(phone: string): AuthUser {
  const db = getDb();
  const existing = db
    .prepare(
      `SELECT id, phone, nickname, role, avatar, last_seen_at, presence,
              disabled, created_at, last_login_at
       FROM users WHERE phone = ?`,
    )
    .get(phone) as UserRow | undefined;

  const now = new Date().toISOString();

  if (existing) {
    db.prepare(
      "UPDATE users SET last_login_at = ?, last_seen_at = ?, presence = NULL WHERE id = ?",
    ).run(now, now, existing.id);
    return toAuthUser({
      ...existing,
      last_login_at: now,
      last_seen_at: now,
      presence: null,
    });
  }

  const totalUsers = (
    db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number }
  ).count;
  const role: UserRole =
    totalUsers === 0 || isAdminPhone(phone) ? "admin" : "user";
  const id = crypto.randomUUID();

  db.prepare(
    "INSERT INTO users (id, phone, nickname, role, created_at, last_login_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(id, phone, null, role, now, now, now);

  return {
    id,
    phone,
    nickname: null,
    role,
    avatar: null,
    status: "online",
    lastSeenAt: now,
    createdAt: now,
    lastLoginAt: now,
  };
}

export function isAdmin(user: AuthUser | null): boolean {
  return user?.role === "admin";
}
