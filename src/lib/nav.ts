export interface NavItem {
  href: string;
  label: string;
  icon: string; // emoji để giữ nhẹ, không cần thư viện icon
  desc: string;
}

export const navItems: NavItem[] = [
  { href: "/", label: "Tổng quan", icon: "📊", desc: "Bảng điều hành tổng hợp" },
  { href: "/san-xuat", label: "Sản xuất", icon: "🏭", desc: "Giám sát dây chuyền & sản lượng" },
  { href: "/don-hang", label: "Đơn hàng & Kho", icon: "📦", desc: "Đơn hàng và tồn kho" },
  { href: "/cong-viec", label: "Công việc & Báo cáo", icon: "🗂️", desc: "Nhiệm vụ và báo cáo" },
];
