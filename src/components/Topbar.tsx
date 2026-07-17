"use client";

import { usePathname } from "next/navigation";
import { navItems } from "@/lib/nav";

export default function Topbar() {
  const pathname = usePathname();
  const current =
    navItems.find((i) =>
      i.href === "/" ? pathname === "/" : pathname.startsWith(i.href)
    ) ?? navItems[0];

  const today = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-5 py-3.5 backdrop-blur">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xl md:hidden">{current.icon}</span>
          <h1 className="truncate text-lg font-semibold text-slate-800">
            {current.label}
          </h1>
        </div>
        <p className="truncate text-xs text-slate-500">{current.desc}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <div className="text-xs capitalize text-slate-500">{today}</div>
          <div className="flex items-center justify-end gap-1.5 text-xs font-medium text-emerald-600">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            Hệ thống trực tuyến
          </div>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
          ĐH
        </div>
      </div>
    </header>
  );
}
