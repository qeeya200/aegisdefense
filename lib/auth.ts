import "server-only";

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";

/**
 * Cookie session + guest accounting.
 *
 * Sessions live in SQLite and only a SHA-256 hash of the cookie token is stored,
 * so a leaked database cannot be replayed as a valid browser session.
 */

export const SESSION_COOKIE = "aegis_session";
export const GUEST_COOKIE = "aegis_guest_turns";
export const GUEST_TURN_LIMIT = 5;

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const GUEST_COOKIE_TTL_SECONDS = 12 * 60 * 60;

export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  phone: string;
  nickname: string | null;
  role: UserRole;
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
}

interface UserRow {
  id: string;
  phone: string;
  nickname: string | null;
  role: string;
  created_at: string;
  last_login_at: string | null;
}

function toAuthUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    phone: row.phone,
    nickname: row.nickname,
    role: row.role === "admin" ? "admin" : "user",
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
  const configured = process.env.AEGIS_ADMIN_PHONES?.split(",") ?? [];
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
      `SELECT u.id, u.phone, u.nickname, u.role, u.created_at, u.last_login_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?
       LIMIT 1`,
    )
    .get(hashToken(token), new Date().toISOString()) as UserRow | undefined;

  return row ? toAuthUser(row) : null;
}

export function getGuestTurnsUsed(): number {
  const raw = cookies().get(GUEST_COOKIE)?.value;
  const parsed = Number.parseInt(raw ?? "0", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function setGuestTurnsUsed(turns: number): void {
  cookies().set(GUEST_COOKIE, String(Math.max(0, turns)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: GUEST_COOKIE_TTL_SECONDS,
  });
}

export function getAuthContext(): AuthContext {
  const user = getSessionUser();
  const turnsUsed = getGuestTurnsUsed();

  return {
    authenticated: Boolean(user),
    user,
    guest: { turnsUsed, limit: GUEST_TURN_LIMIT },
  };
}

export function clearSession(): void {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) {
    getDb()
      .prepare("DELETE FROM sessions WHERE token_hash = ?")
      .run(hashToken(token));
  }
  cookies().delete(SESSION_COOKIE);
}

export function touchUserLogin(userId: string): void {
  getDb()
    .prepare("UPDATE users SET last_login_at = ? WHERE id = ?")
    .run(new Date().toISOString(), userId);
}

/**
 * Finds or creates the user behind a verified phone number. The first account
 * and any number listed in `AEGIS_ADMIN_PHONES` become administrators.
 */
export function ensureUser(phone: string): AuthUser {
  const db = getDb();
  const existing = db
    .prepare(
      "SELECT id, phone, nickname, role, created_at, last_login_at FROM users WHERE phone = ?",
    )
    .get(phone) as UserRow | undefined;

  if (existing) {
    db.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").run(
      new Date().toISOString(),
      existing.id,
    );
    return toAuthUser({
      ...existing,
      last_login_at: new Date().toISOString(),
    });
  }

  const totalUsers = (
    db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number }
  ).count;
  const role: UserRole =
    totalUsers === 0 || isAdminPhone(phone) ? "admin" : "user";
  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  db.prepare(
    "INSERT INTO users (id, phone, nickname, role, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(id, phone, null, role, now, now);

  return {
    id,
    phone,
    nickname: null,
    role,
    createdAt: now,
    lastLoginAt: now,
  };
}

export function isAdmin(user: AuthUser | null): boolean {
  return user?.role === "admin";
}
