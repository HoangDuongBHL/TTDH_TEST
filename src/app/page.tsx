import Link from "next/link";
import { getOverview } from "@/lib/queries";
import { Card, CardHeader, StatCard, Badge } from "@/components/ui";
import {
  ProductionAreaChart,
  RevenueLineChart,
  RegionPieChart,
} from "@/components/charts";
import { formatVND, formatNumber, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const d = await getOverview();
  const k = d.kpis;

  return (
    <div className="space-y-5">
      {/* KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon="💰"
          accent="emerald"
          label="Doanh thu (đơn hoàn thành)"
          value={formatVND(k.revenue)}
          sub={`${k.totalOrders} đơn hàng tổng cộng`}
          trend={{ value: "8%", up: true }}
        />
        <StatCard
          icon="🏭"
          accent="brand"
          label="Sản lượng hiện tại / giờ"
          value={formatNumber(k.outputToday)}
          sub={`${k.runningLines}/${k.totalLines} dây chuyền đang chạy`}
        />
        <StatCard
          icon="📦"
          accent="amber"
          label="Đơn hàng đang xử lý"
          value={formatNumber(k.pendingOrders)}
          sub="Chờ xác nhận / đang giao"
        />
        <StatCard
          icon="⚠️"
          accent="rose"
          label="Cảnh báo tồn kho"
          value={formatNumber(k.lowStockCount)}
          sub={`${k.openTasks} công việc chưa hoàn thành`}
          trend={k.lowStockCount > 0 ? { value: "Chú ý", up: false } : undefined}
        />
      </div>

      {/* Biểu đồ chính */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Sản lượng sản xuất 14 ngày"
            subtitle="Kế hoạch so với thực tế (tất cả dây chuyền)"
          />
          <div className="p-4">
            <ProductionAreaChart data={d.productionSeries} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Doanh thu theo khu vực" subtitle="Đơn đã hoàn thành" />
          <div className="p-4">
            {d.regionSeries.length ? (
              <RegionPieChart data={d.regionSeries} />
            ) : (
              <Empty />
            )}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Doanh thu theo ngày"
          subtitle="Tổng giá trị đơn hoàn thành"
        />
        <div className="p-4">
          {d.revenueSeries.length ? (
            <RevenueLineChart data={d.revenueSeries} />
          ) : (
            <Empty />
          )}
        </div>
      </Card>

      {/* Đơn gần đây + cảnh báo */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Đơn hàng gần đây"
            action={
              <Link href="/don-hang" className="text-xs font-medium text-brand-600 hover:underline">
                Xem tất cả →
              </Link>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                  <th className="px-5 py-2.5 font-medium">Mã đơn</th>
                  <th className="px-5 py-2.5 font-medium">Khách hàng</th>
                  <th className="px-5 py-2.5 font-medium">Khu vực</th>
                  <th className="px-5 py-2.5 text-right font-medium">Giá trị</th>
                  <th className="px-5 py-2.5 font-medium">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {d.recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-5 py-2.5 font-medium text-slate-700">{o.code}</td>
                    <td className="px-5 py-2.5 text-slate-600">{o.customerName}</td>
                    <td className="px-5 py-2.5 text-slate-500">{o.region}</td>
                    <td className="px-5 py-2.5 text-right font-medium text-slate-700">
                      {formatVND(o.totalAmount)}
                    </td>
                    <td className="px-5 py-2.5">
                      <Badge value={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader title="⚠️ Cảnh báo tồn kho thấp" />
            <div className="divide-y divide-slate-50">
              {d.lowStock.length === 0 && <Empty small text="Không có cảnh báo" />}
              {d.lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-700">{p.name}</div>
                    <div className="text-xs text-slate-400">{p.warehouse}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-rose-600">
                      {formatNumber(p.stockQty)}
                    </div>
                    <div className="text-xs text-slate-400">tối thiểu {formatNumber(p.reorderLevel)}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="🔥 Công việc khẩn cấp" />
            <div className="divide-y divide-slate-50">
              {d.urgentTaskList.length === 0 && <Empty small text="Không có việc khẩn" />}
              {d.urgentTaskList.map((t) => (
                <div key={t.id} className="px-5 py-2.5">
                  <div className="text-sm font-medium text-slate-700">{t.title}</div>
                  <div className="text-xs text-slate-400">
                    {t.assignee} · {t.department} · hạn {formatDate(t.dueDate)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Empty({ small, text = "Chưa có dữ liệu" }: { small?: boolean; text?: string }) {
  return (
    <div className={`flex items-center justify-center text-slate-400 ${small ? "px-5 py-6 text-sm" : "h-[220px]"}`}>
      {text}
    </div>
  );
}
