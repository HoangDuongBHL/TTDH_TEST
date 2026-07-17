import { getTasksAndReports } from "@/lib/queries";
import { Card, CardHeader, StatCard, Badge } from "@/components/ui";
import { AddTaskForm, TaskControls } from "@/components/actions";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const COLUMNS = [
  { key: "todo", label: "Chưa làm", dot: "bg-slate-400" },
  { key: "in_progress", label: "Đang làm", dot: "bg-brand-500" },
  { key: "done", label: "Hoàn thành", dot: "bg-emerald-500" },
];

export default async function TasksPage() {
  const { tasks, reports } = await getTasksAndReports();

  const counts = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    done: tasks.filter((t) => t.status === "done").length,
    urgent: tasks.filter((t) => t.priority === "urgent" && t.status !== "done").length,
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard icon="🗂️" accent="brand" label="Tổng công việc" value={String(counts.total)} />
        <StatCard icon="⏸️" accent="amber" label="Chưa làm" value={String(counts.todo)} />
        <StatCard icon="▶️" accent="brand" label="Đang làm" value={String(counts.in_progress)} />
        <StatCard icon="✅" accent="emerald" label="Hoàn thành" value={String(counts.done)} />
        <StatCard icon="🔥" accent="rose" label="Khẩn cấp" value={String(counts.urgent)} />
      </div>

      {/* Thêm công việc */}
      <Card>
        <CardHeader title="Quản lý công việc" subtitle="Bảng Kanban theo trạng thái" action={<AddTaskForm />} />
        <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-3">
          {COLUMNS.map((col) => {
            const list = tasks.filter((t) => t.status === col.key);
            return (
              <div key={col.key} className="rounded-lg bg-slate-50 p-3">
                <div className="mb-3 flex items-center gap-2 px-1">
                  <span className={`inline-block h-2.5 w-2.5 rounded-full ${col.dot}`} />
                  <span className="text-sm font-semibold text-slate-700">{col.label}</span>
                  <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-500">
                    {list.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {list.length === 0 && (
                    <div className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
                      Không có công việc
                    </div>
                  )}
                  {list.map((t) => (
                    <div key={t.id} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium text-slate-800">{t.title}</span>
                        <Badge value={t.priority} />
                      </div>
                      <div className="mt-1.5 text-xs text-slate-500">
                        👤 {t.assignee} · {t.department}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">📅 Hạn: {formatDate(t.dueDate)}</div>
                      <div className="mt-2.5 border-t border-slate-100 pt-2">
                        <TaskControls id={t.id} status={t.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Báo cáo */}
      <Card>
        <CardHeader title="Báo cáo điều hành" subtitle="Báo cáo mới nhất từ các bộ phận" />
        <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
          {reports.map((r) => (
            <div key={r.id} className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-800">{r.title}</h4>
                <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                  {r.type}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-400">
                {r.period} · {r.author}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.summary}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
