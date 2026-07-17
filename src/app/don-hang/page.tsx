import { getOrdersAndInventory } from "@/lib/queries";
import { Card, CardHeader, StatCard, Badge } from "@/components/ui";
import { CategoryBarChart } from "@/components/charts";
import { StatusSelect, RestockControls } from "@/components/actions";
import { formatVND, formatNumber, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Chờ xử lý" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "shipping", label: "Đang giao" },
  { value: "completed", label: "Hoàn thành" },
  { value: "cancelled", label: "Đã huỷ" },
];

export default async function OrdersPage() {
  const { orders, products, categorySeries, inventoryValue } =
    await getOrdersAndInventory();

  const pending = orders.filter((o) =>
    ["pending", "confirmed", "shipping"].includes(o.status)
  ).length;
  const completedValue = orders
    .filter((o) => o.status === "completed")
    .reduce((s, o) => s + o.totalAmount, 0);
  const lowStock = products.filter((p) => p.stockQty < p.reorderLevel);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="🧾" accent="brand" label="Tổng đơn hàng" value={formatNumber(orders.length)} />
        <StatCard icon="⏳" accent="amber" label="Đang xử lý" value={formatNumber(pending)} />
        <StatCard icon="💰" accent="emerald" label="Doanh thu hoàn thành" value={formatVND(completedValue)} />
        <StatCard
          icon="🏬"
          accent="rose"
          label="Giá trị tồn kho"
          value={formatVND(inventoryValue)}
          sub={`${lowStock.length} mặt hàng dưới định mức`}
        />
      </div>

      <Card>
        <CardHeader title="Doanh thu theo nhóm sản phẩm" subtitle="Đơn đã hoàn thành" />
        <div className="p-4">
          {categorySeries.length ? (
            <CategoryBarChart data={categorySeries} />
          ) : (
            <div className="flex h-[200px] items-center justify-center text-slate-400">
              Chưa có dữ liệu
            </div>
          )}
        </div>
      </Card>

      {/* Đơn hàng */}
      <Card>
        <CardHeader title="Danh sách đơn hàng" subtitle="Thay đổi trạng thái trực tiếp" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                <th className="px-5 py-2.5 font-medium">Mã đơn</th>
                <th className="px-5 py-2.5 font-medium">Khách hàng</th>
                <th className="px-5 py-2.5 font-medium">Khu vực</th>
                <th className="px-5 py-2.5 font-medium">Ngày</th>
                <th className="px-5 py-2.5 text-center font-medium">SL mặt hàng</th>
                <th className="px-5 py-2.5 text-right font-medium">Giá trị</th>
                <th className="px-5 py-2.5 font-medium">Trạng thái</th>
                <th className="px-5 py-2.5 font-medium">Cập nhật</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <td className="px-5 py-2.5 font-medium text-slate-700">{o.code}</td>
                  <td className="px-5 py-2.5 text-slate-600">{o.customerName}</td>
                  <td className="px-5 py-2.5 text-slate-500">{o.region}</td>
                  <td className="px-5 py-2.5 text-slate-500">{formatDate(o.orderDate)}</td>
                  <td className="px-5 py-2.5 text-center text-slate-500">{o.items.length}</td>
                  <td className="px-5 py-2.5 text-right font-medium text-slate-700">
                    {formatVND(o.totalAmount)}
                  </td>
                  <td className="px-5 py-2.5">
                    <Badge value={o.status} />
                  </td>
                  <td className="px-5 py-2.5">
                    <StatusSelect
                      id={o.id}
                      value={o.status}
                      endpoint="/api/orders"
                      options={ORDER_STATUS_OPTIONS}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Tồn kho */}
      <Card>
        <CardHeader title="Tồn kho sản phẩm" subtitle="Nhập / xuất kho theo số lượng" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                <th className="px-5 py-2.5 font-medium">Mã SKU</th>
                <th className="px-5 py-2.5 font-medium">Sản phẩm</th>
                <th className="px-5 py-2.5 font-medium">Nhóm</th>
                <th className="px-5 py-2.5 text-right font-medium">Đơn giá</th>
                <th className="px-5 py-2.5 text-right font-medium">Tồn kho</th>
                <th className="px-5 py-2.5 text-center font-medium">Tình trạng</th>
                <th className="px-5 py-2.5 text-right font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const low = p.stockQty < p.reorderLevel;
                return (
                  <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-5 py-2.5 font-mono text-xs text-slate-500">{p.sku}</td>
                    <td className="px-5 py-2.5 font-medium text-slate-700">{p.name}</td>
                    <td className="px-5 py-2.5 text-slate-500">{p.category}</td>
                    <td className="px-5 py-2.5 text-right text-slate-600">{formatVND(p.unitPrice)}</td>
                    <td className="px-5 py-2.5 text-right">
                      <span className={low ? "font-semibold text-rose-600" : "font-medium text-slate-700"}>
                        {formatNumber(p.stockQty)}
                      </span>
                      <span className="text-slate-400"> {p.unit}</span>
                    </td>
                    <td className="px-5 py-2.5 text-center">
                      {low ? (
                        <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                          Thấp
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          Đủ
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-2.5">
                      <RestockControls id={p.id} />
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
