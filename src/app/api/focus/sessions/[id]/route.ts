import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => null) as { memo?: unknown } | null;
  const memo = typeof body?.memo === "string" ? body.memo.trim().slice(0, 120) : "";
  if (!memo) return NextResponse.json({ error: "Memo is required" }, { status: 400 });

  const record = await prisma.studyRecord.findFirst({ where: { id, userId: user.id }, select: { id: true } });
  if (!record) return NextResponse.json({ error: "Record not found" }, { status: 404 });
  await prisma.studyRecord.update({ where: { id }, data: { subject: memo } });
  revalidatePath("/matters");
  revalidatePath("/profile");
  return NextResponse.json({ ok: true });
}
