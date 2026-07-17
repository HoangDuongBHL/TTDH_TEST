import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Deterministic pseudo-random so seeds are repeatable & charts look natural.
let seed = 42;
function rand() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}
function randInt(min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function daysAgo(n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

async function main() {
  console.log("🧹 Xoá dữ liệu cũ...");
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productionRecord.deleteMany();
  await prisma.productionLine.deleteMany();
  await prisma.product.deleteMany();
  await prisma.task.deleteMany();
  await prisma.report.deleteMany();

  // ---- Dây chuyền sản xuất ------------------------------------------------
  console.log("🏭 Tạo dây chuyền sản xuất...");
  const linesData = [
    { code: "DC-01", name: "Dây chuyền lon 330ml", location: "Xưởng A", status: "running", capacity: 12000, currentRate: 11200 },
    { code: "DC-02", name: "Dây chuyền chai 450ml", location: "Xưởng A", status: "running", capacity: 8000, currentRate: 7400 },
    { code: "DC-03", name: "Dây chuyền bia hơi (keg)", location: "Xưởng B", status: "maintenance", capacity: 5000, currentRate: 0 },
    { code: "DC-04", name: "Dây chuyền lon 500ml", location: "Xưởng B", status: "running", capacity: 9000, currentRate: 8600 },
    { code: "DC-05", name: "Dây chuyền nước giải khát", location: "Xưởng C", status: "idle", capacity: 6000, currentRate: 0 },
  ];
  const lines = [];
  for (const l of linesData) {
    lines.push(await prisma.productionLine.create({ data: l }));
  }

  // ---- Bản ghi sản xuất 14 ngày gần nhất ----------------------------------
  console.log("📈 Tạo bản ghi sản xuất...");
  const shifts = ["Ca 1", "Ca 2", "Ca 3"];
  for (let d = 13; d >= 0; d--) {
    const date = daysAgo(d);
    for (const line of lines) {
      // Dây chuyền bảo trì/nghỉ vẫn có vài ngày chạy trong quá khứ
      const activeChance = line.status === "maintenance" ? 0.5 : line.status === "idle" ? 0.6 : 0.95;
      if (rand() > activeChance) continue;
      for (const shift of shifts) {
        const planned = Math.round(line.capacity * 8 * (0.85 + rand() * 0.2)); // 8h/ca
        const actual = Math.round(planned * (0.8 + rand() * 0.22));
        const defect = Math.round(actual * (rand() * 0.03));
        await prisma.productionRecord.create({
          data: { lineId: line.id, date, shift, plannedQty: planned, actualQty: actual, defectQty: defect },
        });
      }
    }
  }

  // ---- Sản phẩm & tồn kho -------------------------------------------------
  console.log("🍺 Tạo sản phẩm & tồn kho...");
  const productsData = [
    { sku: "BHL-L330", name: "Bia Hạ Long Lon 330ml", category: "Bia lon", unit: "thùng", unitPrice: 245000, stockQty: 3200, reorderLevel: 800, warehouse: "Kho tổng" },
    { sku: "BHL-L500", name: "Bia Hạ Long Lon 500ml", category: "Bia lon", unit: "thùng", unitPrice: 312000, stockQty: 640, reorderLevel: 700, warehouse: "Kho tổng" },
    { sku: "BHL-C450", name: "Bia Hạ Long Chai 450ml", category: "Bia chai", unit: "két", unitPrice: 198000, stockQty: 2100, reorderLevel: 600, warehouse: "Kho tổng" },
    { sku: "BHL-PREM", name: "Hạ Long Premium Lon 330ml", category: "Bia lon", unit: "thùng", unitPrice: 365000, stockQty: 1500, reorderLevel: 500, warehouse: "Kho tổng" },
    { sku: "BHL-HOI", name: "Bia hơi Hạ Long (keg 30L)", category: "Bia hơi", unit: "keg", unitPrice: 520000, stockQty: 380, reorderLevel: 200, warehouse: "Kho lạnh" },
    { sku: "BHL-DRAFT", name: "Hạ Long Draft Chai 330ml", category: "Bia chai", unit: "két", unitPrice: 176000, stockQty: 920, reorderLevel: 400, warehouse: "Kho tổng" },
    { sku: "BHL-NCC", name: "Nước cam có ga Hạ Long", category: "Nước giải khát", unit: "thùng", unitPrice: 132000, stockQty: 180, reorderLevel: 300, warehouse: "Kho tổng" },
    { sku: "BHL-SODA", name: "Soda Hạ Long chai 300ml", category: "Nước giải khát", unit: "két", unitPrice: 96000, stockQty: 1250, reorderLevel: 300, warehouse: "Kho tổng" },
    { sku: "BHL-0.0", name: "Bia không cồn Hạ Long 0.0", category: "Bia lon", unit: "thùng", unitPrice: 288000, stockQty: 540, reorderLevel: 250, warehouse: "Kho tổng" },
    { sku: "BHL-GIFT", name: "Hộp quà Tết Hạ Long", category: "Bia lon", unit: "hộp", unitPrice: 450000, stockQty: 60, reorderLevel: 150, warehouse: "Kho quà tặng" },
  ];
  const products = [];
  for (const p of productsData) {
    products.push(await prisma.product.create({ data: p }));
  }

  // ---- Đơn hàng -----------------------------------------------------------
  console.log("🧾 Tạo đơn hàng...");
  const customers = [
    { name: "NPP Minh Anh - Hạ Long", region: "Miền Bắc" },
    { name: "Siêu thị BigC Hà Nội", region: "Miền Bắc" },
    { name: "NPP Thành Đạt - Hải Phòng", region: "Miền Bắc" },
    { name: "Chuỗi nhà hàng Biển Đông", region: "Miền Trung" },
    { name: "NPP Phú Xuân - Đà Nẵng", region: "Miền Trung" },
    { name: "WinMart Miền Nam", region: "Miền Nam" },
    { name: "NPP Sài Gòn Beverage", region: "Miền Nam" },
    { name: "Khách sạn Mường Thanh", region: "Miền Bắc" },
    { name: "NPP Hồng Hà - Quảng Ninh", region: "Miền Bắc" },
  ];
  const statuses = ["pending", "confirmed", "shipping", "completed", "completed", "completed", "cancelled"];

  let orderNo = 1;
  for (let d = 20; d >= 0; d--) {
    const ordersToday = randInt(0, 3);
    for (let i = 0; i < ordersToday; i++) {
      const cust = pick(customers);
      const status = pick(statuses);
      const nItems = randInt(1, 4);
      const chosen = new Set<number>();
      const items: { productId: number; quantity: number; unitPrice: number }[] = [];
      let total = 0;
      for (let k = 0; k < nItems; k++) {
        const prod = pick(products);
        if (chosen.has(prod.id)) continue;
        chosen.add(prod.id);
        const qty = randInt(10, 200);
        items.push({ productId: prod.id, quantity: qty, unitPrice: prod.unitPrice });
        total += qty * prod.unitPrice;
      }
      if (items.length === 0) continue;
      const code = `DH${String(daysAgo(d).getFullYear()).slice(2)}${String(orderNo).padStart(4, "0")}`;
      orderNo++;
      await prisma.order.create({
        data: {
          code,
          customerName: cust.name,
          region: cust.region,
          status,
          orderDate: daysAgo(d),
          totalAmount: total,
          items: { create: items },
        },
      });
    }
  }

  // ---- Công việc ----------------------------------------------------------
  console.log("✅ Tạo công việc...");
  const tasksData = [
    { title: "Bảo trì định kỳ dây chuyền DC-03", assignee: "Nguyễn Văn Hùng", department: "Kỹ thuật", priority: "high", status: "in_progress", dueDate: daysAgo(-2) },
    { title: "Kiểm nghiệm chất lượng lô lon 500ml", assignee: "Trần Thị Lan", department: "Chất lượng", priority: "urgent", status: "in_progress", dueDate: daysAgo(-1) },
    { title: "Nhập bổ sung tồn kho Lon 500ml", assignee: "Phạm Quốc Toản", department: "Kho vận", priority: "high", status: "todo", dueDate: daysAgo(-3) },
    { title: "Chốt hợp đồng NPP Sài Gòn Beverage", assignee: "Lê Minh Châu", department: "Kinh doanh", priority: "medium", status: "todo", dueDate: daysAgo(-5) },
    { title: "Vệ sinh CIP dây chuyền lon 330ml", assignee: "Nguyễn Văn Hùng", department: "Sản xuất", priority: "medium", status: "done", dueDate: daysAgo(2) },
    { title: "Lập kế hoạch sản xuất tuần 30", assignee: "Đỗ Thị Mai", department: "Sản xuất", priority: "high", status: "in_progress", dueDate: daysAgo(-1) },
    { title: "Đối soát công nợ NPP Miền Bắc", assignee: "Lê Minh Châu", department: "Kinh doanh", priority: "medium", status: "todo", dueDate: daysAgo(-4) },
    { title: "Hiệu chuẩn thiết bị đo nồng độ cồn", assignee: "Trần Thị Lan", department: "Chất lượng", priority: "low", status: "todo", dueDate: daysAgo(-7) },
    { title: "Xử lý khiếu nại lô hàng Đà Nẵng", assignee: "Lê Minh Châu", department: "Kinh doanh", priority: "urgent", status: "in_progress", dueDate: daysAgo(0) },
    { title: "Kiểm kê kho quà tặng cuối tháng", assignee: "Phạm Quốc Toản", department: "Kho vận", priority: "medium", status: "todo", dueDate: daysAgo(-6) },
    { title: "Đào tạo ATLĐ cho công nhân Xưởng B", assignee: "Đỗ Thị Mai", department: "Sản xuất", priority: "low", status: "done", dueDate: daysAgo(3) },
    { title: "Nâng cấp phần mềm SCADA dây chuyền", assignee: "Nguyễn Văn Hùng", department: "Kỹ thuật", priority: "medium", status: "todo", dueDate: daysAgo(-10) },
  ];
  for (const t of tasksData) {
    await prisma.task.create({ data: t });
  }

  // ---- Báo cáo ------------------------------------------------------------
  console.log("📊 Tạo báo cáo...");
  const reportsData = [
    { title: "Báo cáo sản lượng tuần 29", type: "Sản xuất", period: "Tuần 29/2026", author: "Đỗ Thị Mai", summary: "Tổng sản lượng đạt 1.42 triệu lon, hoàn thành 96% kế hoạch tuần. DC-03 dừng bảo trì 2 ngày." },
    { title: "Báo cáo doanh thu bán hàng", type: "Kinh doanh", period: "Tuần 29/2026", author: "Lê Minh Châu", summary: "Doanh thu tăng 8% so với tuần trước, khu vực Miền Bắc dẫn đầu. 3 đơn hàng lớn chờ xác nhận." },
    { title: "Báo cáo tồn kho & cảnh báo", type: "Kho", period: "Tuần 29/2026", author: "Phạm Quốc Toản", summary: "2 mặt hàng dưới mức tồn tối thiểu (Lon 500ml, Nước cam có ga). Đề xuất nhập bổ sung." },
    { title: "Báo cáo chất lượng lô sản xuất", type: "Chất lượng", period: "Tuần 29/2026", author: "Trần Thị Lan", summary: "Tỷ lệ lỗi trung bình 1.2%, trong ngưỡng cho phép. 1 lô lon 500ml đang chờ tái kiểm." },
    { title: "Báo cáo hiệu suất thiết bị (OEE)", type: "Sản xuất", period: "Tháng 6/2026", author: "Nguyễn Văn Hùng", summary: "OEE trung bình toàn nhà máy đạt 78%. Dây chuyền DC-01 dẫn đầu với 86%." },
    { title: "Báo cáo tổng hợp điều hành tháng 6", type: "Kinh doanh", period: "Tháng 6/2026", author: "Đỗ Thị Mai", summary: "Đạt 102% kế hoạch doanh thu tháng. Chi phí vận hành giảm 3%. Đề xuất mở rộng phân phối Miền Trung." },
  ];
  for (const r of reportsData) {
    await prisma.report.create({ data: r });
  }

  const counts = {
    lines: await prisma.productionLine.count(),
    records: await prisma.productionRecord.count(),
    products: await prisma.product.count(),
    orders: await prisma.order.count(),
    tasks: await prisma.task.count(),
    reports: await prisma.report.count(),
  };
  console.log("✅ Seed hoàn tất:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
