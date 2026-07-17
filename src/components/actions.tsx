"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

// ---- Dropdown đổi trạng thái (đơn hàng / dây chuyền) ----------------------
export function StatusSelect({
  id,
  value,
  endpoint,
  options,
}: {
  id: number;
  value: string;
  endpoint: string; // ví dụ "/api/orders"
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [saving, setSaving] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const status = e.target.value;
    setSaving(true);
    const res = await fetch(`${endpoint}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setSaving(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error ?? "Cập nhật thất bại");
      return;
    }
    start(() => router.refresh());
  }

  return (
    <select
      defaultValue={value}
      onChange={onChange}
      disabled={saving || pending}
      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:opacity-50"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

// ---- Nhập / xuất kho ------------------------------------------------------
export function RestockControls({ id }: { id: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [qty, setQty] = useState(100);
  const [busy, setBusy] = useState(false);

  async function adjust(sign: number) {
    setBusy(true);
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta: sign * qty }),
    });
    setBusy(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error ?? "Cập nhật thất bại");
      return;
    }
    start(() => router.refresh());
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <input
        type="number"
        min={1}
        value={qty}
        onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
        className="w-16 rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
      />
      <button
        onClick={() => adjust(1)}
        disabled={busy || pending}
        title="Nhập kho"
        className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
      >
        + Nhập
      </button>
      <button
        onClick={() => adjust(-1)}
        disabled={busy || pending}
        title="Xuất kho"
        className="rounded-md bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
      >
        − Xuất
      </button>
    </div>
  );
}

// ---- Điều khiển công việc: đổi trạng thái nhanh + xoá ---------------------
export function TaskControls({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState(false);

  async function setStatus(next: string) {
    setBusy(true);
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusy(false);
    if (!res.ok) return alert("Cập nhật thất bại");
    start(() => router.refresh());
  }

  async function remove() {
    if (!confirm("Xoá công việc này?")) return;
    setBusy(true);
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) return alert("Xoá thất bại");
    start(() => router.refresh());
  }

  const flow: Record<string, { next: string; label: string } | null> = {
    todo: { next: "in_progress", label: "▶ Bắt đầu" },
    in_progress: { next: "done", label: "✓ Hoàn thành" },
    done: null,
  };
  const action = flow[status];

  return (
    <div className="flex items-center justify-end gap-1.5">
      {action && (
        <button
          onClick={() => setStatus(action.next)}
          disabled={busy || pending}
          className="rounded-md bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100 disabled:opacity-50"
        >
          {action.label}
        </button>
      )}
      {status === "done" && (
        <button
          onClick={() => setStatus("todo")}
          disabled={busy || pending}
          className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-50"
        >
          ↺ Mở lại
        </button>
      )}
      <button
        onClick={remove}
        disabled={busy || pending}
        title="Xoá"
        className="rounded-md px-1.5 py-1 text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
      >
        🗑
      </button>
    </div>
  );
}

// ---- Form thêm công việc --------------------------------------------------
export function AddTaskForm() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: "",
    assignee: "",
    department: "Sản xuất",
    priority: "medium",
    dueDate: "",
  });

  function upd(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error ?? "Không thể tạo công việc");
      return;
    }
    setForm({ title: "", assignee: "", department: "Sản xuất", priority: "medium", dueDate: "" });
    setOpen(false);
    start(() => router.refresh());
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-brand-700"
      >
        + Thêm công việc
      </button>
    );
  }

  const input =
    "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500";

  return (
    <form
      onSubmit={submit}
      className="grid w-full grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <label className="mb-1 block text-xs font-medium text-slate-600">Tên công việc</label>
        <input
          className={input}
          value={form.title}
          onChange={(e) => upd("title", e.target.value)}
          placeholder="Ví dụ: Kiểm tra dây chuyền DC-02"
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Người phụ trách</label>
        <input
          className={input}
          value={form.assignee}
          onChange={(e) => upd("assignee", e.target.value)}
          placeholder="Họ và tên"
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Bộ phận</label>
        <select className={input} value={form.department} onChange={(e) => upd("department", e.target.value)}>
          {["Sản xuất", "Kho vận", "Kinh doanh", "Chất lượng", "Kỹ thuật"].map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Mức ưu tiên</label>
        <select className={input} value={form.priority} onChange={(e) => upd("priority", e.target.value)}>
          <option value="low">Thấp</option>
          <option value="medium">Trung bình</option>
          <option value="high">Cao</option>
          <option value="urgent">Khẩn cấp</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Hạn hoàn thành</label>
        <input
          type="date"
          className={input}
          value={form.dueDate}
          onChange={(e) => upd("dueDate", e.target.value)}
          required
        />
      </div>
      <div className="flex items-center gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={busy || pending}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {busy ? "Đang lưu..." : "Lưu công việc"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Huỷ
        </button>
      </div>
    </form>
  );
}
