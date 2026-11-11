"use client";

import { Skeleton } from "@heroui/react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/**
 * Shared loading placeholders backed by HeroUI `Skeleton`. Colors use the
 * project `elevated` token so the shimmer reads correctly in both themes.
 */
export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <Skeleton
      className={cn(
        "rounded-lg bg-elevated/70 dark:bg-elevated/70",
        className,
      )}
    />
  );
}

/** Mirrors `PageHeader` so route fallbacks keep the same vertical rhythm. */
export function PageHeaderSkeleton({
  actions = 0,
  className,
}: {
  actions?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex flex-col gap-6 pb-8 pt-4 md:flex-row md:items-end md:justify-between md:pb-9 lg:pt-5",
        className,
      )}
    >
      <div className="w-full max-w-3xl">
        <SkeletonBlock className="h-[34px] w-56 rounded-md md:h-[43px] md:w-72" />
        <SkeletonBlock className="mt-3 h-5 w-full max-w-2xl" />
      </div>
      {actions > 0 ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {Array.from({ length: actions }).map((_, index) => (
            <SkeletonBlock key={index} className="h-8 w-28 rounded-lg" />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Route fallback for the command center, matching its hero + sections. */
export function HomeSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-12 pt-4 lg:pt-5">
      <section className="grid items-center gap-8 xl:grid-cols-[1.05fr_0.95fr] xl:gap-6">
        <div className="max-w-2xl">
          <SkeletonBlock className="h-10 w-[88%] rounded-lg md:h-[67px]" />
          <SkeletonBlock className="mt-1 h-10 w-[72%] rounded-lg md:h-[67px]" />
          <SkeletonBlock className="mt-2 h-10 w-[58%] rounded-lg md:mt-3 md:h-[67px]" />
          <SkeletonBlock className="mt-1 h-10 w-[46%] rounded-lg md:h-[67px]" />

          <div className="mt-6 space-y-2">
            <SkeletonBlock className="h-4 w-full max-w-xl rounded" />
            <SkeletonBlock className="h-4 w-4/5 max-w-md rounded" />
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <SkeletonBlock className="h-11 w-44 rounded-lg" />
            <SkeletonBlock className="h-11 w-36 rounded-lg" />
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
            <SkeletonBlock className="h-3 w-28 rounded" />
            <SkeletonBlock className="h-3 w-24 rounded" />
            <SkeletonBlock className="h-3 w-20 rounded" />
          </div>
        </div>

        <SkeletonBlock className="hidden h-[430px] rounded-xl xl:block" />
        <SkeletonBlock className="mt-2 h-[380px] rounded-xl xl:hidden" />
      </section>

      <section className="grid grid-cols-2 gap-x-6 gap-y-7 border-t border-white/[0.06] pt-7 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index}>
            <SkeletonBlock className="h-6 w-10 rounded" />
            <SkeletonBlock className="mt-2 h-3 w-full max-w-[110px] rounded" />
            <SkeletonBlock className="mt-1.5 h-3 w-3/4 rounded" />
          </div>
        ))}
      </section>

      <section>
        <div className="flex items-center gap-2.5">
          <SkeletonBlock className="h-px w-7 rounded-none" />
          <SkeletonBlock className="h-3 w-40 rounded" />
        </div>

        <div className="mt-6 grid gap-10 xl:grid-cols-12 xl:gap-0">
          <div className="space-y-4 xl:col-span-7 xl:pr-10">
            <div className="space-y-2 border-b border-white/[0.06] pb-5">
              <SkeletonBlock className="h-5 w-48 rounded" />
              <SkeletonBlock className="h-3 w-full max-w-md rounded" />
            </div>
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex gap-4 py-2">
                <SkeletonBlock className="h-9 w-9 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 space-y-2">
                  <SkeletonBlock className="h-4 w-1/3 rounded" />
                  <SkeletonBlock className="h-3 w-full rounded" />
                  <SkeletonBlock className="h-3 w-4/5 rounded" />
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {Array.from({ length: 7 }).map((_, index) => (
                <SkeletonBlock key={index} className="h-5 w-20 rounded-full" />
              ))}
            </div>
            <SkeletonBlock className="mt-6 h-9 w-full rounded-lg" />
          </div>

          <div className="border-t border-white/[0.06] pt-10 xl:col-span-5 xl:border-l xl:border-t-0 xl:pl-10 xl:pt-0">
            <div className="space-y-2 border-b border-white/[0.06] pb-5">
              <SkeletonBlock className="h-5 w-40 rounded" />
              <SkeletonBlock className="h-3 w-full rounded" />
            </div>
            <div className="pt-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="space-y-2 border-b border-white/[0.045] pb-3 pt-1 last:border-b-0"
                >
                  <SkeletonBlock className="h-4 w-2/3 rounded" />
                  <SkeletonBlock className="h-3 w-full rounded" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function CardGridSkeleton({
  count = 6,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", className)}
    >
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonBlock key={index} className="h-[256px] rounded-xl" />
      ))}
    </div>
  );
}

/** Mirrors the library row layout: icon + title/meta on the left, actions right. */
export function ListSkeleton({
  rows = 6,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={className}>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex flex-wrap items-center justify-between gap-3 border-t border-line/50 px-1 py-3"
        >
          <div className="flex min-w-0 items-start gap-3">
            <SkeletonBlock className="mt-0.5 h-8 w-8 shrink-0 rounded-lg" />
            <div className="min-w-0 space-y-1.5 pt-0.5">
              <SkeletonBlock className="h-3.5 w-40 max-w-full rounded" />
              <SkeletonBlock className="h-3 w-28 rounded" />
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <SkeletonBlock className="h-7 w-12 rounded-md" />
            <SkeletonBlock className="h-7 w-7 rounded-md" />
            <SkeletonBlock className="h-7 w-7 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Mirrors the defense room: tall transcript on the left, rail cards on the right. */
export function StudioSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-6 xl:grid-cols-12">
      <SkeletonBlock className="h-[calc(100dvh-230px)] min-h-[620px] rounded-xl xl:col-span-8" />
      <div className="space-y-6 xl:col-span-4">
        <SkeletonBlock className="h-[420px] rounded-xl" />
        <SkeletonBlock className="h-[240px] rounded-xl" />
      </div>
    </div>
  );
}

/** Mirrors the admin console: stats row, settings card, then the users table. */
export function AdminSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-[68px] rounded-xl" />
        ))}
      </div>

      <div className="rounded-xl border border-line/50 bg-panel/80 backdrop-blur-sm p-5">
        <SkeletonBlock className="h-4 w-28 rounded" />
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <SkeletonBlock className="h-[52px] rounded-xl" />
          <SkeletonBlock className="h-[52px] rounded-xl" />
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div>
            <SkeletonBlock className="h-3 w-24 rounded" />
            <div className="mt-3 space-y-3">
              <SkeletonBlock className="h-[60px] rounded-xl" />
              <SkeletonBlock className="h-[60px] rounded-xl" />
              <SkeletonBlock className="h-[60px] rounded-xl" />
              <div className="grid grid-cols-2 gap-3">
                <SkeletonBlock className="h-[60px] rounded-xl" />
                <SkeletonBlock className="h-[60px] rounded-xl" />
              </div>
            </div>
          </div>
          <div>
            <SkeletonBlock className="h-3 w-24 rounded" />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <SkeletonBlock className="h-[60px] rounded-xl" />
              <SkeletonBlock className="h-[60px] rounded-xl" />
              <SkeletonBlock className="h-[60px] rounded-xl" />
              <SkeletonBlock className="h-[60px] rounded-xl" />
              <SkeletonBlock className="h-[60px] rounded-xl sm:col-span-2" />
            </div>
          </div>
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div>
            <SkeletonBlock className="h-3 w-20 rounded" />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <SkeletonBlock className="h-[72px] rounded-xl" />
              <SkeletonBlock className="h-[72px] rounded-xl" />
            </div>
          </div>
          <div>
            <SkeletonBlock className="h-3 w-20 rounded" />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <SkeletonBlock className="h-[72px] rounded-xl" />
            </div>
          </div>
        </div>
        <div className="mt-5 border-t border-line/50 pt-4">
          <div className="flex items-center justify-between gap-3">
            <SkeletonBlock className="h-3 w-24 rounded" />
            <SkeletonBlock className="h-6 w-11 rounded-full" />
          </div>
          <SkeletonBlock className="mt-3 h-[86px] rounded-xl" />
        </div>
        <SkeletonBlock className="mt-5 h-9 w-32 rounded-lg" />
      </div>

      <div className="rounded-xl border border-line/50 bg-panel/80 backdrop-blur-sm p-5">
        <SkeletonBlock className="h-4 w-28 rounded" />
        <div className="mt-5 space-y-3">
          <SkeletonBlock className="h-3 w-full max-w-[520px] rounded" />
          {Array.from({ length: 5 }).map((_, index) => (
            <SkeletonBlock key={index} className="h-9 w-full rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Full-page fallback for `/judges`, matching `PageHeader` + `JudgeHub`. */
export function JudgesPageSkeleton() {
  return (
    <div aria-hidden="true">
      <PageHeaderSkeleton actions={2} />
      <div className="space-y-5">
        <div className="overflow-hidden rounded-xl border border-line/50 bg-panel/80 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-4 border-b border-white/[0.055] px-4 py-3">
            <SkeletonBlock className="h-6 w-16 rounded" />
            <SkeletonBlock className="h-6 w-16 rounded" />
            <SkeletonBlock className="h-6 w-16 rounded" />
          </div>
        </div>
        <div className="pt-1">
          <CardGridSkeleton count={5} />
        </div>
        <div className="flex justify-end px-1">
          <SkeletonBlock className="h-8 w-44 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

/** Full-page fallback for `/library`, matching `PageHeader` + `LibraryWorkspace`. */
export function LibraryPageSkeleton() {
  return (
    <div aria-hidden="true">
      <PageHeaderSkeleton />
      <div className="rounded-xl border border-line/50 bg-panel/80 backdrop-blur-sm p-5">
        <div className="flex items-center gap-5 border-b border-white/[0.055]">
          <SkeletonBlock className="mb-2 h-6 w-24 rounded" />
          <SkeletonBlock className="mb-2 h-6 w-20 rounded" />
          <SkeletonBlock className="mb-2 h-6 w-20 rounded" />
        </div>
        <ListSkeleton rows={6} className="pt-3" />
      </div>
    </div>
  );
}

/** Full-page fallback for `/admin`. */
export function AdminPageSkeleton() {
  return (
    <div aria-hidden="true">
      <PageHeaderSkeleton />
      <AdminSkeleton />
    </div>
  );
}

/** Full-page fallback for `/studio`. */
export function StudioPageSkeleton() {
  return (
    <div aria-hidden="true">
      <PageHeaderSkeleton actions={1} />
      <StudioSkeleton />
    </div>
  );
}

/** Full-page fallback for `/upload`, matching the ingestion grid. */
export function UploadPageSkeleton() {
  return (
    <div aria-hidden="true">
      <PageHeaderSkeleton />
      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <SkeletonBlock className="h-[490px] rounded-xl" />
        </div>
        <aside className="space-y-6 xl:col-span-4">
          <SkeletonBlock className="h-[445px] rounded-xl" />
          <SkeletonBlock className="h-[300px] rounded-xl" />
          <SkeletonBlock className="h-[155px] rounded-xl" />
        </aside>
      </div>
    </div>
  );
}

/** Full-page fallback for `/report`, matching the report sections. */
export function ReportPageSkeleton() {
  return (
    <div aria-hidden="true">
      <PageHeaderSkeleton actions={3} />
      <div className="space-y-5">
        <SkeletonBlock className="h-[280px] rounded-xl" />
        <div className="grid gap-5 xl:grid-cols-[1.02fr_0.98fr]">
          <SkeletonBlock className="h-[360px] rounded-xl" />
          <SkeletonBlock className="h-[360px] rounded-xl" />
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <SkeletonBlock className="h-[280px] rounded-xl" />
          <SkeletonBlock className="h-[280px] rounded-xl" />
          <SkeletonBlock className="h-[280px] rounded-xl" />
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <SkeletonBlock className="h-[240px] rounded-xl" />
          <SkeletonBlock className="h-[240px] rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/** Full-page fallback for `/login`. */
export function LoginPageSkeleton() {
  return (
    <div aria-hidden="true">
      <PageHeaderSkeleton />
      <div className="grid w-full max-w-4xl gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-10">
        <SkeletonBlock className="h-[210px] rounded-xl" />
        <div className="space-y-4">
          <SkeletonBlock className="h-[110px] rounded-xl" />
          <SkeletonBlock className="h-[130px] rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/** Full-page fallback for `/video`. */
export function VideoPageSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex w-full max-w-5xl flex-col gap-5 py-2"
    >
      <div className="flex items-center gap-2.5">
        <SkeletonBlock className="h-4 w-4 rounded" />
        <SkeletonBlock className="h-5 w-24 rounded" />
      </div>
      <SkeletonBlock className="aspect-video w-full rounded-xl" />
      <SkeletonBlock className="h-3 w-40 rounded" />
    </div>
  );
}

/**
 * Root `loading.tsx` fallback. The root boundary is what renders when the
 * router swaps segments, so it dispatches on the destination pathname instead
 * of always showing the home layout.
 */
export function RouteSkeleton() {
  const pathname = usePathname() ?? "/";
  const path =
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  if (path === "/") return <HomeSkeleton />;
  if (path.startsWith("/judges")) return <JudgesPageSkeleton />;
  if (path.startsWith("/upload")) return <UploadPageSkeleton />;
  if (path.startsWith("/studio")) return <StudioPageSkeleton />;
  if (path.startsWith("/report")) return <ReportPageSkeleton />;
  if (path.startsWith("/library")) return <LibraryPageSkeleton />;
  if (path.startsWith("/admin")) return <AdminPageSkeleton />;
  if (path.startsWith("/login")) return <LoginPageSkeleton />;
  if (path.startsWith("/video")) return <VideoPageSkeleton />;
  return null;
}
