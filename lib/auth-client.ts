"use client";

import type { AccountUser, AuthState } from "@/types";

/**
 * Browser-side session helpers. Components never read the HttpOnly cookie;
 * they ask `/api/auth/me` and listen for the local auth-change event.
 */

export const AUTH_CHANGED_EVENT = "vetrum:auth-changed";

export interface AuthSnapshot {
  state: AuthState | null;
  user: AccountUser | null;
  guest: AuthState["guest"];
}

const GUEST_FALLBACK: AuthState["guest"] = { turnsUsed: 0, limit: 5 };

export async function fetchAuthState(): Promise<AuthState | null> {
  try {
    const response = await fetch("/api/auth/me", {
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      !("authenticated" in payload)
    ) {
      return null;
    }
    return payload as AuthState;
  } catch {
    return null;
  }
}

export function guestQuota(state: AuthState | null): AuthState["guest"] {
  return state?.guest ?? GUEST_FALLBACK;
}

export function notifyAuthChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT));
}

export async function signOut(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
  } finally {
    notifyAuthChanged();
  }
}

/** Reads a JSON API error defensively, falling back to a generic message. */
export async function readApiError(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const payload: unknown = await response.json();
    if (
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      payload.error &&
      typeof (payload.error as { message?: unknown }).message === "string"
    ) {
      return (payload.error as { message: string }).message;
    }
  } catch {
    // Non-JSON failure; use the caller-provided fallback.
  }
  return fallback;
}
