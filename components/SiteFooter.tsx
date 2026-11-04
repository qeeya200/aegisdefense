"use client";

export function SiteFooter() {
  return (
    <footer className="print:hidden border-t border-line/60 px-4 py-6 md:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1560px] items-center gap-2 text-[12px] text-slate-500">
        <span>© {new Date().getFullYear()} AegisDefense. All Rights Reserved.</span>
      </div>
    </footer>
  );
}
