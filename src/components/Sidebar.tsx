"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/lib/nav";

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col bg-brand-950 text-slate-200">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500 text-2xl shadow-lg">
          🍺
        </div>
        <div>
          <div className="text-base font-bold leading-tight text-white">TTDH</div>
          <div className="text-xs text-brand-200">Trung tâm Điều hành</div>
        </div>
      </div>

      <nav className="thin-scroll flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                active
                  ? "bg-brand-600 text-white shadow"
                  : "text-brand-100/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className="mt-0.5 text-lg">{item.icon}</span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{item.label}</span>
                <span
                  className={`block text-[11px] leading-tight ${
                    active ? "text-brand-100" : "text-brand-200/60"
                  }`}
                >
                  {item.desc}
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-6 py-4 text-[11px] text-brand-200/70">
        <div className="font-semibold text-brand-100">Bia Hạ Long</div>
        <div>© 2026 · Phiên bản 0.1</div>
      </div>
    </aside>
  );
}
