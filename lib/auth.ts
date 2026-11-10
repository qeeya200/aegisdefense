import "server-only";

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { execute, getGlobalSettings, query, queryOne } from "@/lib/db";
import type { OnlineStatus } from "@/types";

/**
 * Cookie session + guest accounting.
 *
 * Sessions live in Netlify Database and only a SHA-256 hash of the cookie token
 * is stored, so a leaked database cannot be replayed as a valid browser
 * session.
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

export async function createSession(userId: string): Promise<Date> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await execute("DELETE FROM sessions WHERE expires_at < ?", [
    new Date().toISOString(),
  ]);
  await execute(
    "INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
    [hashToken(token), userId, new Date().toISOString(), expiresAt.toISOString()],
  );

  setSessionCookie(token, expiresAt);
  return expiresAt;
}

export async function getSessionUser(): Promise<AuthUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = await queryOne<UserRow>(
    `SELECT u.id, u.phone, u.nickname, u.role, u.avatar, u.last_seen_at, u.presence,
            u.disabled, u.created_at, u.last_login_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?
     LIMIT 1`,
    [hashToken(token), new Date().toISOString()],
  );

  if (!row) return null;

  // A disabled account loses every active session immediately.
  if (row.disabled === 1) {
    await execute("DELETE FROM sessions WHERE user_id = ?", [row.id]);
    return null;
  }

  return toAuthUser(row);
}

/** Used by the SMS sign-in flow before a session is created. */
export async function isUserDisabledByPhone(phone: string): Promise<boolean> {
  const row = await queryOne<{ disabled: number }>(
    "SELECT disabled FROM users WHERE phone = ? LIMIT 1",
    [phone],
  );
  return row?.disabled === 1;
}

export function getGuestTurnsUsed(): number {
  const raw = cookies().get(GUEST_COOKIE)?.value;
  const parsed = Number.parseInt(raw ?? "0", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export async function getGuestTurnLimit(): Promise<number> {
  return (await getGlobalSettings()).guest.turnLimit;
}

export async function setGuestTurnsUsed(turns: number): Promise<void> {
  const settings = await getGlobalSettings();
  cookies().set(GUEST_COOKIE, String(Math.max(0, turns)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: settings.guest.windowHours * 60 * 60,
  });
}

export async function getAuthContext(): Promise<AuthContext> {
  const [user, settings] = await Promise.all([
    getSessionUser(),
    getGlobalSettings(),
  ]);
  const turnsUsed = getGuestTurnsUsed();

  return {
    authenticated: Boolean(user),
    user,
    guest: { turnsUsed, limit: settings.guest.turnLimit },
    limits: { minDialogueChars: settings.defense.minDialogueChars },
  };
}

export async function clearSession(): Promise<void> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) {
    const row = await queryOne<{ id: string }>(
      `SELECT u.id FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?
       LIMIT 1`,
      [hashToken(token)],
    );

    await execute("DELETE FROM sessions WHERE token_hash = ?", [
      hashToken(token),
    ]);
    if (row) await markUserOffline(row.id);
  }
  cookies().delete(SESSION_COOKIE);
}

/** Clears presence immediately (explicit sign-out or a closing browser tab). */
export async function markUserOffline(userId: string): Promise<void> {
  await execute(
    "UPDATE users SET last_seen_at = NULL, presence = NULL WHERE id = ?",
    [userId],
  );
}

/** Records activity for presence; `away` reflects a hidden/idle browser tab. */
export async function touchUserPresence(
  userId: string,
  away = false,
): Promise<string> {
  const now = new Date().toISOString();
  await execute("UPDATE users SET last_seen_at = ?, presence = ? WHERE id = ?", [
    now,
    away ? "away" : null,
    userId,
  ]);
  return now;
}

export async function touchUserLogin(userId: string): Promise<void> {
  await touchUserPresence(userId);
  await execute("UPDATE users SET last_login_at = ? WHERE id = ?", [
    new Date().toISOString(),
    userId,
  ]);
}

export interface LoginRecord {
  id: number;
  loginAt: string;
  ip: string;
  userAgent: string;
}

/** Appends an audit row for a completed sign-in. */
export async function recordLogin(
  userId: string,
  meta: { ip?: string | null; userAgent?: string | null } = {},
): Promise<void> {
  await execute(
    "INSERT INTO login_records (user_id, login_at, ip, user_agent) VALUES (?, ?, ?, ?)",
    [
      userId,
      new Date().toISOString(),
      (meta.ip ?? "").trim().slice(0, 64),
      (meta.userAgent ?? "").trim().slice(0, 300),
    ],
  );
}

/** Most recent sign-ins for one account, newest first. */
export async function listLoginRecords(
  userId: string,
  limit = 50,
): Promise<LoginRecord[]> {
  const capped = Math.min(200, Math.max(1, Math.round(limit)));
  const rows = await query<{
    id: number;
    login_at: string;
    ip: string;
    user_agent: string;
  }>(
    `SELECT id, login_at, ip, user_agent FROM login_records
     WHERE user_id = ? ORDER BY id DESC LIMIT ?`,
    [userId, capped],
  );

  return rows.map((row) => ({
    id: Number(row.id),
    loginAt: row.login_at,
    ip: row.ip,
    userAgent: row.user_agent,
  }));
}

/**
 * Finds or creates the user behind a verified phone number. The first account
 * and any number listed in `VETRUM_ADMIN_PHONES` become administrators.
 */
export async function ensureUser(phone: string): Promise<AuthUser> {
  const now = new Date().toISOString();
  const total = await queryOne<{ count: string }>(
    "SELECT COUNT(*) AS count FROM users",
  );
  const role: UserRole =
    Number(total?.count ?? 0) === 0 || isAdminPhone(phone) ? "admin" : "user";
  const id = crypto.randomUUID();

  const row = await queryOne<UserRow>(
    `INSERT INTO users (id, phone, nickname, role, created_at, last_login_at, last_seen_at)
     VALUES (?, ?, NULL, ?, ?, ?, ?)
     ON CONFLICT (phone) DO UPDATE SET
       last_login_at = excluded.last_login_at,
       last_seen_at = excluded.last_seen_at,
       presence = NULL
     RETURNING id, phone, nickname, role, avatar, last_seen_at, presence,
               disabled, created_at, last_login_at`,
    [id, phone, role, now, now, now],
  );

  if (!row) throw new Error("The account could not be created.");

  return toAuthUser(row);
}

export function isAdmin(user: AuthUser | null): boolean {
  return user?.role === "admin";
}
