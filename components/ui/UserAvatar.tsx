"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  avatarInitial,
  fallbackGradient,
  isDataAvatar,
  presetGradient,
} from "@/lib/avatars";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { OnlineStatus } from "@/types";

export type UserAvatarSize = "xs" | "sm" | "md" | "lg";

export interface UserAvatarIdentity {
  id?: string;
  phone?: string;
  nickname?: string | null;
  avatar?: string | null;
  status?: OnlineStatus;
}

interface UserAvatarProps {
  user: UserAvatarIdentity | null;
  size?: UserAvatarSize;
  showStatus?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<UserAvatarSize, string> = {
  xs: "h-5 w-5 text-[8px]",
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-[12px]",
  lg: "h-14 w-14 text-[17px]",
};

const DOT_SIZE_CLASSES: Record<UserAvatarSize, string> = {
  xs: "h-1.5 w-1.5",
  sm: "h-2 w-2",
  md: "h-2.5 w-2.5",
  lg: "h-3 w-3",
};

// Literal hex values: the global emerald/amber/slate tokens are intentionally
// remapped onto the blue ramp, so semantic presence colours must bypass them.
const STATUS_DOT_CLASSES: Record<OnlineStatus, string> = {
  online: "bg-[#10b981]",
  away: "bg-[#f59e0b]",
  offline: "bg-[#94a3b8]",
};

const STATUS_LABEL_KEYS: Record<OnlineStatus, TranslationKey> = {
  online: "account.status.online",
  away: "account.status.away",
  offline: "account.status.offline",
};

export function UserAvatar({
  user,
  size = "md",
  showStatus = false,
  className,
}: UserAvatarProps) {
  const { t } = useLanguage();

  const nickname = user?.nickname ?? null;
  const phone = user?.phone ?? null;
  const avatar = user?.avatar ?? null;
  const status = user?.status;
  const seed = user?.id || phone || nickname || "aegis";
  const initial = avatarInitial(nickname, phone);
  const gradient = presetGradient(avatar) ?? fallbackGradient(seed);
  const displayName =
    nickname?.trim() || (phone ? `+86 ${phone}` : "AegisDefense");
  const statusLabel = status ? t(STATUS_LABEL_KEYS[status]) : null;

  return (
    <span
      role="img"
      aria-label={statusLabel ? `${displayName} · ${statusLabel}` : displayName}
      title={statusLabel ?? undefined}
      className={cn(
        "relative inline-flex shrink-0",
        SIZE_CLASSES[size],
        className,
      )}
    >
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-line/60 bg-elevated font-semibold text-[#ffffff] transition-[border-color,box-shadow] duration-200 hover:border-[#2563eb]/50 hover:shadow-[0_0_0_2px_rgba(37,99,235,0.12)]">
        {isDataAvatar(avatar) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatar}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center leading-none"
            style={{ backgroundImage: gradient }}
          >
            {initial}
          </span>
        )}
      </span>

      {showStatus && status ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute -bottom-0.5 -right-0.5 rounded-full transition-colors duration-200",
            "ring-2 ring-[#ffffff] dark:ring-[#0f172a]",
            DOT_SIZE_CLASSES[size],
            STATUS_DOT_CLASSES[status],
          )}
        />
      ) : null}
    </span>
  );
}
