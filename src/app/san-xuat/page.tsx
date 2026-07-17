import { getProduction } from "@/lib/queries";
import { Card, CardHeader, StatCard, Badge } from "@/components/ui";
import { ProductionAreaChart } from "@/components/charts";
import { StatusSelect } from "@/components/actions";
import { formatNumber, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const LINE_STATUS_OPTIONS = [
  { value: "running", label: "Đang chạy" },
  { value: "idle", label: "Nghỉ" },
  { value: "maintenance", label: "Bảo trì" },
  { value: "stopped", label: "Dừng" },
];

export default async function ProductionPage() {
  const { lines, records, series, stats } = await getProduction();

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon="📋"
          accent="brand"
          label="Sản lượng kế hoạch (14 ngày)"
          value={formatNumber(stats.totalPlanned)}
        />
        <StatCard
          icon="✅"
          accent="emerald"
          label="Sản lượng thực tế (14 ngày)"
          value={formatNumber(stats.totalActual)}
          sub={`Hoàn thành ${stats.completion}% kế hoạch`}
        />
        <StatCard
          icon="🎯"
          accent="amber"
          label="Tỷ lệ hoàn thành"
          value={`${stats.completion}%`}
        />
        <StatCard
          icon="🧪"
          accent="rose"
          label="Tỷ lệ lỗi"
          value={`${stats.defectRate.toFixed(2)}%`}
          sub={`${formatNumber(stats.totalDefect)} sản phẩm lỗi`}
        />
      </div>

      {/* Trạng thái dây chuyền */}
      <Card>
        <CardHeader
          title="Trạng thái dây chuyền sản xuất"
          subtitle="Bấm để thay đổi trạng thái vận hành"
        />
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {lines.map((l) => {
            const util = l.capacity ? Math.round((l.currentRate / l.capacity) * 100) : 0;
            return (
              <div key={l.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-800">{l.code}</span>
                      <Badge value={l.status} />
                    </div>
                    <div className="mt-0.5 text-sm text-slate-600">{l.name}</div>
                    <div className="text-xs text-slate-400">{l.location}</div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Hiệu suất</span>
                    <span className="font-medium text-slate-700">{util}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        l.status === "running" ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                      style={{ width: `${Math.min(util, 100)}%` }}
                    />
                  </div>
                  <div className="mt-1 flex justify-between text-xs text-slate-400">
                    <span>{formatNumber(l.currentRate)} sp/h</span>
                    <span>CS: {formatNumber(l.capacity)} sp/h</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Đổi trạng thái</span>
                  <StatusSelect
                    id={l.id}
                    value={l.status}
                    endpoint="/api/production-lines"
                    options={LINE_STATUS_OPTIONS}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <CardHeader title="Diễn biến sản lượng" subtitle="Kế hoạch vs thực tế theo ngày" />
        <div className="p-4">
          <ProductionAreaChart data={series} />
        </div>
      </Card>

      {/* Bản ghi gần đây */}
      <Card>
        <CardHeader title="Bản ghi sản xuất gần đây" subtitle="40 bản ghi mới nhất" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                <th className="px-5 py-2.5 font-medium">Ngày</th>
                <th className="px-5 py-2.5 font-medium">Dây chuyền</th>
                <th className="px-5 py-2.5 font-medium">Ca</th>
                <th className="px-5 py-2.5 text-right font-medium">Kế hoạch</th>
                <th className="px-5 py-2.5 text-right font-medium">Thực tế</th>
                <th className="px-5 py-2.5 text-right font-medium">Lỗi</th>
                <th className="px-5 py-2.5 text-right font-medium">Đạt</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => {
                const rate = r.plannedQty ? Math.round((r.actualQty / r.plannedQty) * 100) : 0;
                return (
                  <tr key={r.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-5 py-2.5 text-slate-600">{formatDate(r.date)}</td>
                    <td className="px-5 py-2.5 font-medium text-slate-700">{r.line.code}</td>
                    <td className="px-5 py-2.5 text-slate-500">{r.shift}</td>
                    <td className="px-5 py-2.5 text-right text-slate-600">{formatNumber(r.plannedQty)}</td>
                    <td className="px-5 py-2.5 text-right font-medium text-slate-700">{formatNumber(r.actualQty)}</td>
                    <td className="px-5 py-2.5 text-right text-rose-500">{formatNumber(r.defectQty)}</td>
                    <td className="px-5 py-2.5 text-right">
                      <span className={rate >= 95 ? "text-emerald-600" : rate >= 85 ? "text-amber-600" : "text-rose-600"}>
                        {rate}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
