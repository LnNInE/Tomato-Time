import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const style = await prisma.tomatoStyle.findUnique({ where: { id } });
  if (!style) return NextResponse.json({ error: "Style not found" }, { status: 404 });

  const owned = id === "classic" || await prisma.userTomatoStyle.findUnique({
    where: { userId_styleId: { userId: user.id, styleId: id } },
  });
  if (!owned) return NextResponse.json({ error: "Style not owned" }, { status: 403 });

  await prisma.userWallet.upsert({
    where: { userId: user.id },
    update: { activeStyleId: id },
    create: { userId: user.id, coins: 0, activeStyleId: id },
  });

  return NextResponse.json({ ok: true });
}
