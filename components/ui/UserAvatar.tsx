"use client";

import { Avatar } from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  avatarInitial,
  fallbackGradient,
  isAssetAvatar,
  isDataAvatar,
  presetGradient,
} from "@/lib/avatars";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { OnlineStatus } from "@/types";

export type UserAvatarSize = "xs" | "sm" | "md" | "lg";
export type AvatarActivity = "idle" | "thinking" | "speaking";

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
  activity?: AvatarActivity;
  className?: string;
}

const SIZE_CLASSES: Record<UserAvatarSize, string> = {
  xs: "h-5 w-5",
  sm: "h-7 w-7",
  md: "h-9 w-9",
  lg: "h-14 w-14",
};

const FALLBACK_FONT_SIZES: Record<UserAvatarSize, number> = {
  xs: 8,
  sm: 10,
  md: 12,
  lg: 17,
};

// 尺寸含 2px 内描边，绿色圆点本体 = 外径 - 4px。
const DOT_SIZE_CLASSES: Record<UserAvatarSize, string> = {
  xs: "h-2 w-2",
  sm: "h-2.5 w-2.5",
  md: "h-3.5 w-3.5",
  lg: "h-4 w-4",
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
  activity = "idle",
  className,
}: UserAvatarProps) {
  const { t } = useLanguage();

  const nickname = user?.nickname ?? null;
  const phone = user?.phone ?? null;
  const avatar = user?.avatar ?? null;
  const presence = user?.status;
  const seed = user?.id || phone || nickname || "vetrum";
  const initial = avatarInitial(nickname, phone);
  const gradient = presetGradient(avatar) ?? fallbackGradient(seed);
  const hasImageAvatar = isDataAvatar(avatar) || isAssetAvatar(avatar);
  const displayName =
    nickname?.trim() || (phone ? `+86 ${phone}` : "Vetrum");
  const statusLabel = presence ? t(STATUS_LABEL_KEYS[presence]) : null;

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
      <Avatar
        src={hasImageAvatar ? avatar : undefined}
        alt={displayName}
        showFallback
        radius="full"
        classNames={{
          base: "h-full w-full border border-line/60 bg-elevated text-[#ffffff] font-normal transition-[border-color,box-shadow] duration-200 hover:border-[#2563eb]/50 hover:shadow-[0_0_0_2px_rgba(37,99,235,0.12)]",
          img: "h-full w-full object-cover",
          fallback: "h-full w-full",
        }}
        fallback={
          <span
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center leading-none"
            style={{
              backgroundImage: gradient,
              fontSize: FALLBACK_FONT_SIZES[size],
            }}
          >
            {initial}
          </span>
        }
      />

      {activity === "speaking" ? (
        <span
          aria-hidden="true"
          data-activity="speaking"
          className="avatar-speak-ring"
        />
      ) : null}

      {activity === "thinking" ? (
        <span
          aria-hidden="true"
          data-activity="thinking"
          className="absolute -bottom-1 -right-1 flex items-center gap-[2px] rounded-full bg-[#ffffff] px-[3px] py-[3px] ring-1 ring-line/60 dark:bg-[#0f172a]"
        >
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="avatar-think-dot h-[3px] w-[3px] rounded-full bg-[#2563eb] dark:bg-[#93c5fd]"
              style={{ animationDelay: `${index * 150}ms` }}
            />
          ))}
        </span>
      ) : null}

      {showStatus && presence ? (
        <span
          aria-hidden="true"
          className={cn(
            // 贴在头像框内侧：负偏移 + ring 会溢出到父级 padding 外，
            // 一旦祖先容器裁剪（滚动区、圆角卡片）圆点就会被切掉一角。
            // 改用 bottom-0/right-0 + 内描边，完全不越界。
            "absolute bottom-0 right-0 rounded-full border-2 transition-colors duration-200",
            "border-[#ffffff] dark:border-[#0f172a]",
            DOT_SIZE_CLASSES[size],
            STATUS_DOT_CLASSES[presence],
          )}
        />
      ) : null}
    </span>
  );
}
