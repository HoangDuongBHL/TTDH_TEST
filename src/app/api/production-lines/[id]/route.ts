import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID = ["running", "idle", "maintenance", "stopped"];

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  const body = await req.json();
  const status = body.status as string;

  if (!VALID.includes(status)) {
    return NextResponse.json({ error: "Trạng thái không hợp lệ" }, { status: 400 });
  }

  const line = await prisma.productionLine.findUnique({ where: { id } });
  if (!line) {
    return NextResponse.json({ error: "Không tìm thấy dây chuyền" }, { status: 404 });
  }

  // Khi dừng/bảo trì/nghỉ thì sản lượng hiện tại = 0; khi chạy khôi phục ~ 90% công suất
  const currentRate =
    status === "running" ? Math.round(line.capacity * 0.9) : 0;

  const updated = await prisma.productionLine.update({
    where: { id },
    data: { status, currentRate },
  });

  return NextResponse.json(updated);
}
