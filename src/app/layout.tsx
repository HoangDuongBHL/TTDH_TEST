import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export const metadata: Metadata = {
  title: "TTDH · Trung tâm Điều hành · Bia Hạ Long",
  description: "Bảng điều hành sản xuất, đơn hàng, kho và công việc — Bia Hạ Long",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            <main className="flex-1 p-4 sm:p-5 lg:p-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
