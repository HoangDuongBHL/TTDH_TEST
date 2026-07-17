import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Nhập/xuất kho: điều chỉnh tồn theo delta (dương = nhập, âm = xuất)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  const body = await req.json();
  const delta = Number(body.delta);

  if (!Number.isFinite(delta) || delta === 0) {
    return NextResponse.json({ error: "Số lượng không hợp lệ" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ error: "Không tìm thấy sản phẩm" }, { status: 404 });
  }

  const newQty = product.stockQty + delta;
  if (newQty < 0) {
    return NextResponse.json(
      { error: "Tồn kho không đủ để xuất" },
      { status: 400 }
    );
  }

  const updated = await prisma.product.update({
    where: { id },
    data: { stockQty: newQty },
  });
  return NextResponse.json(updated);
}
