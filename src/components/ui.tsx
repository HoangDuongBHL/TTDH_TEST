import { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white shadow-card ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  action,
  subtitle,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  trend,
  accent = "brand",
}: {
  label: string;
  value: string;
  sub?: string;
  icon: string;
  trend?: { value: string; up: boolean };
  accent?: "brand" | "emerald" | "amber" | "rose";
}) {
  const accents: Record<string, string> = {
    brand: "bg-brand-50 text-brand-700",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
      <div className="flex items-start justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg text-xl ${accents[accent]}`}
        >
          {icon}
        </div>
        {trend && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              trend.up
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {trend.up ? "▲" : "▼"} {trend.value}
          </span>
        )}
      </div>
      <div className="mt-3 text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-sm text-slate-600">{label}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-400">{sub}</div>}
    </div>
  );
}

const badgeStyles: Record<string, string> = {
  // trạng thái dây chuyền
  running: "bg-emerald-100 text-emerald-700",
  idle: "bg-slate-100 text-slate-600",
  maintenance: "bg-amber-100 text-amber-700",
  stopped: "bg-rose-100 text-rose-700",
  // trạng thái đơn hàng
  pending: "bg-slate-100 text-slate-600",
  confirmed: "bg-brand-100 text-brand-700",
  shipping: "bg-amber-100 text-amber-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700",
  // công việc
  todo: "bg-slate-100 text-slate-600",
  in_progress: "bg-brand-100 text-brand-700",
  done: "bg-emerald-100 text-emerald-700",
  // ưu tiên
  low: "bg-slate-100 text-slate-600",
  medium: "bg-brand-100 text-brand-700",
  high: "bg-amber-100 text-amber-700",
  urgent: "bg-rose-100 text-rose-700",
};

const badgeLabels: Record<string, string> = {
  running: "Đang chạy",
  idle: "Nghỉ",
  maintenance: "Bảo trì",
  stopped: "Dừng",
  pending: "Chờ xử lý",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  completed: "Hoàn thành",
  cancelled: "Đã huỷ",
  todo: "Chưa làm",
  in_progress: "Đang làm",
  done: "Hoàn thành",
  low: "Thấp",
  medium: "Trung bình",
  high: "Cao",
  urgent: "Khẩn cấp",
};

export function Badge({ value }: { value: string }) {
  const style = badgeStyles[value] ?? "bg-slate-100 text-slate-600";
  const label = badgeLabels[value] ?? value;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}
