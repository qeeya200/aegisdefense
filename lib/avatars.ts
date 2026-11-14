/**
 * Shared avatar helpers.
 *
 * A user avatar is one of three things:
 *   1. `data:image/...` — a browser-compressed custom upload,
 *   2. `preset:<id>` — one of the built-in gradient tiles,
 *   3. `null` — the deterministic gradient + initial fallback.
 */

export interface AvatarPreset {
  id: string;
  from: string;
  to: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: "ocean", from: "#2563eb", to: "#38bdf8" },
  { id: "midnight", from: "#1d4ed8", to: "#312e81" },
  { id: "sky", from: "#3b82f6", to: "#93c5fd" },
  { id: "steel", from: "#334155", to: "#64748b" },
  { id: "teal", from: "#0f766e", to: "#2dd4bf" },
  { id: "violet", from: "#6d28d9", to: "#c4b5fd" },
];

const FALLBACK_GRADIENTS = [
  ["#2563eb", "#38bdf8"],
  ["#1d4ed8", "#6d28d9"],
  ["#0f766e", "#0ea5e9"],
  ["#334155", "#2563eb"],
  ["#7c3aed", "#3b82f6"],
] as const;

/** Custom uploads are compressed client-side; this caps the stored data URL. */
export const MAX_AVATAR_DATA_CHARS = 300_000;
export const MAX_AVATAR_SOURCE_BYTES = 8 * 1024 * 1024;
const ALLOWED_DATA_PREFIX =
  /^data:image\/(?:png|jpeg|webp|gif|bmp);base64,/i;

export function isPresetAvatar(
  value: string | null | undefined,
): value is string {
  if (!value?.startsWith("preset:")) return false;
  return AVATAR_PRESETS.some((preset) => `preset:${preset.id}` === value);
}

export function isDataAvatar(
  value: string | null | undefined,
): value is string {
  return Boolean(value && ALLOWED_DATA_PREFIX.test(value));
}

/** Static asset path shipped with the app, e.g. `/sa.png` for preset judges. */
export function isAssetAvatar(
  value: string | null | undefined,
): value is string {
  return Boolean(
    value && value.startsWith("/") && !value.startsWith("//"),
  );
}


/** Server-side guard for values accepted by `PATCH /api/auth/me`. */
export function isValidAvatarValue(value: string): boolean {
  if (value.startsWith("preset:")) return isPresetAvatar(value);
  return isDataAvatar(value) && value.length <= MAX_AVATAR_DATA_CHARS;
}

export function presetGradient(
  value: string | null | undefined,
): string | null {
  const preset = AVATAR_PRESETS.find((entry) => `preset:${entry.id}` === value);
  return preset
    ? `linear-gradient(135deg, ${preset.from}, ${preset.to})`
    : null;
}

export function fallbackGradient(seed: string): string {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  const [from, to] = FALLBACK_GRADIENTS[hash % FALLBACK_GRADIENTS.length];
  return `linear-gradient(135deg, ${from}, ${to})`;
}

export function avatarInitial(
  nickname?: string | null,
  phone?: string | null,
): string {
  const name = nickname?.trim();
  if (name) {
    const first = Array.from(name)[0];
    if (first) return first.toUpperCase();
  }
  if (phone && phone.length >= 2) return phone.slice(-2);
  return "?";
}
