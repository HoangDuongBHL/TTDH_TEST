import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const DEPTS = ["Sản xuất", "Kho vận", "Kinh doanh", "Chất lượng", "Kỹ thuật"];
const PRIORITIES = ["low", "medium", "high", "urgent"];

export async function POST(req: NextRequest) {
  const body = await req.json();
  const title = (body.title ?? "").toString().trim();
  const assignee = (body.assignee ?? "").toString().trim();
  const department = body.department as string;
  const priority = (body.priority as string) || "medium";
  const dueDate = body.dueDate ? new Date(body.dueDate) : null;

  if (!title || !assignee) {
    return NextResponse.json(
      { error: "Vui lòng nhập tên công việc và người phụ trách" },
      { status: 400 }
    );
  }
  if (!DEPTS.includes(department)) {
    return NextResponse.json({ error: "Bộ phận không hợp lệ" }, { status: 400 });
  }
  if (!PRIORITIES.includes(priority)) {
    return NextResponse.json({ error: "Mức ưu tiên không hợp lệ" }, { status: 400 });
  }
  if (!dueDate || isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: "Hạn hoàn thành không hợp lệ" }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: { title, assignee, department, priority, status: "todo", dueDate },
  });
  return NextResponse.json(task, { status: 201 });
}
