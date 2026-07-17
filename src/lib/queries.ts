import { prisma } from "./prisma";
import { formatDateShort } from "./format";

// Server-side data helpers. Dùng trong Server Components.

export async function getOverview() {
  const [lines, products, orders, tasks, records] = await Promise.all([
    prisma.productionLine.findMany(),
    prisma.product.findMany(),
    prisma.order.findMany({ orderBy: { orderDate: "desc" } }),
    prisma.task.findMany(),
    prisma.productionRecord.findMany({ orderBy: { date: "asc" } }),
  ]);

  const runningLines = lines.filter((l) => l.status === "running").length;
  const outputToday = lines.reduce((s, l) => s + l.currentRate, 0);

  const completedOrders = orders.filter((o) => o.status === "completed");
  const revenue = completedOrders.reduce((s, o) => s + o.totalAmount, 0);
  const pendingOrders = orders.filter((o) =>
    ["pending", "confirmed", "shipping"].includes(o.status)
  ).length;

  const lowStock = products.filter((p) => p.stockQty < p.reorderLevel);
  const openTasks = tasks.filter((t) => t.status !== "done");
  const urgentTasks = tasks.filter(
    (t) => t.priority === "urgent" && t.status !== "done"
  );

  // Sản xuất theo ngày (kế hoạch vs thực tế)
  const byDay = new Map<string, { planned: number; actual: number; ts: number }>();
  for (const r of records) {
    const key = formatDateShort(r.date);
    const cur = byDay.get(key) ?? { planned: 0, actual: 0, ts: r.date.getTime() };
    cur.planned += r.plannedQty;
    cur.actual += r.actualQty;
    byDay.set(key, cur);
  }
  const productionSeries = Array.from(byDay.entries())
    .sort((a, b) => a[1].ts - b[1].ts)
    .map(([label, v]) => ({
      label,
      "Kế hoạch": v.planned,
      "Thực tế": v.actual,
    }));

  // Doanh thu theo ngày (đơn hoàn thành)
  const revByDay = new Map<string, { total: number; ts: number }>();
  for (const o of completedOrders) {
    const key = formatDateShort(o.orderDate);
    const cur = revByDay.get(key) ?? { total: 0, ts: o.orderDate.getTime() };
    cur.total += o.totalAmount;
    revByDay.set(key, cur);
  }
  const revenueSeries = Array.from(revByDay.entries())
    .sort((a, b) => a[1].ts - b[1].ts)
    .map(([label, v]) => ({ label, "Doanh thu": v.total }));

  // Doanh thu theo khu vực
  const byRegion = new Map<string, number>();
  for (const o of completedOrders) {
    byRegion.set(o.region, (byRegion.get(o.region) ?? 0) + o.totalAmount);
  }
  const regionSeries = Array.from(byRegion.entries()).map(([label, value]) => ({
    label,
    value,
  }));

  return {
    kpis: {
      revenue,
      outputToday,
      runningLines,
      totalLines: lines.length,
      pendingOrders,
      totalOrders: orders.length,
      lowStockCount: lowStock.length,
      openTasks: openTasks.length,
      urgentTasks: urgentTasks.length,
    },
    productionSeries,
    revenueSeries,
    regionSeries,
    recentOrders: orders.slice(0, 6),
    lowStock,
    urgentTaskList: urgentTasks,
    lines,
  };
}

export async function getProduction() {
  const lines = await prisma.productionLine.findMany({ orderBy: { code: "asc" } });
  const records = await prisma.productionRecord.findMany({
    orderBy: { date: "desc" },
    take: 40,
    include: { line: true },
  });

  // Tổng hợp hôm nay theo dây chuyền cho biểu đồ
  const all = await prisma.productionRecord.findMany({ orderBy: { date: "asc" } });
  const byDay = new Map<string, { planned: number; actual: number; ts: number }>();
  for (const r of all) {
    const key = formatDateShort(r.date);
    const cur = byDay.get(key) ?? { planned: 0, actual: 0, ts: r.date.getTime() };
    cur.planned += r.plannedQty;
    cur.actual += r.actualQty;
    byDay.set(key, cur);
  }
  const series = Array.from(byDay.entries())
    .sort((a, b) => a[1].ts - b[1].ts)
    .map(([label, v]) => ({ label, "Kế hoạch": v.planned, "Thực tế": v.actual }));

  const totalPlanned = all.reduce((s, r) => s + r.plannedQty, 0);
  const totalActual = all.reduce((s, r) => s + r.actualQty, 0);
  const totalDefect = all.reduce((s, r) => s + r.defectQty, 0);

  return {
    lines,
    records,
    series,
    stats: {
      totalPlanned,
      totalActual,
      totalDefect,
      completion: totalPlanned ? Math.round((totalActual / totalPlanned) * 100) : 0,
      defectRate: totalActual ? (totalDefect / totalActual) * 100 : 0,
    },
  };
}

export async function getOrdersAndInventory() {
  const [orders, products] = await Promise.all([
    prisma.order.findMany({
      orderBy: { orderDate: "desc" },
      include: { items: { include: { product: true } } },
    }),
    prisma.product.findMany({ orderBy: { name: "asc" } }),
  ]);

  const byCategory = new Map<string, number>();
  for (const o of orders.filter((o) => o.status === "completed")) {
    for (const it of o.items) {
      const cat = it.product.category;
      byCategory.set(cat, (byCategory.get(cat) ?? 0) + it.quantity * it.unitPrice);
    }
  }
  const categorySeries = Array.from(byCategory.entries()).map(([label, value]) => ({
    label,
    value,
  }));

  const inventoryValue = products.reduce((s, p) => s + p.stockQty * p.unitPrice, 0);

  return { orders, products, categorySeries, inventoryValue };
}

export async function getTasksAndReports() {
  const [tasks, reports] = await Promise.all([
    prisma.task.findMany({ orderBy: [{ status: "asc" }, { dueDate: "asc" }] }),
    prisma.report.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  return { tasks, reports };
}
