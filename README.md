# TTDH — Trung tâm Điều hành (Bia Hạ Long)

Bảng điều hành vận hành nhà máy bia: giám sát **sản xuất**, quản lý **đơn hàng & kho**, theo dõi **công việc & báo cáo**, cùng trang **tổng quan** với KPI và biểu đồ.

## Công nghệ

- **Next.js 14** (App Router) + **TypeScript**
- **Prisma** + **SQLite** (cơ sở dữ liệu thật, không cần server ngoài)
- **Tailwind CSS**
- **Recharts** (biểu đồ)
- Giao diện tiếng Việt

## Chạy dự án

```bash
npm install            # cài phụ thuộc (đã cài sẵn)
npm run db:push        # tạo/đồng bộ CSDL SQLite (prisma/dev.db)
npm run db:seed        # nạp dữ liệu mẫu (dây chuyền, sản phẩm, đơn hàng, công việc...)
npm run dev            # chạy máy chủ phát triển tại http://localhost:3000
```

Làm lại dữ liệu từ đầu: `npm run db:reset`.
Build production: `npm run build && npm start`.

## Cấu trúc

```
prisma/
  schema.prisma       # mô hình dữ liệu (ProductionLine, Product, Order, Task, Report...)
  seed.ts             # dữ liệu mẫu tiếng Việt
src/
  app/
    page.tsx          # Tổng quan (KPI + biểu đồ)
    san-xuat/         # Giám sát sản xuất
    don-hang/         # Đơn hàng & kho
    cong-viec/        # Công việc & báo cáo
    api/              # Route handlers (CRUD): production-lines, orders, tasks, products
  components/         # Sidebar, Topbar, charts, thẻ UI, thao tác client
  lib/                # prisma client, truy vấn, định dạng số/tiền, cấu hình nav
```

## Tính năng tương tác (ghi vào CSDL thật)

- **Sản xuất:** đổi trạng thái dây chuyền (Đang chạy / Nghỉ / Bảo trì / Dừng).
- **Đơn hàng:** cập nhật trạng thái đơn (Chờ xử lý → … → Hoàn thành / Huỷ).
- **Kho:** nhập / xuất tồn kho theo số lượng, cảnh báo dưới định mức.
- **Công việc:** thêm mới, chuyển trạng thái (Kanban), xoá.

Mọi thay đổi được lưu qua Prisma vào `prisma/dev.db` và giao diện tự làm mới.
