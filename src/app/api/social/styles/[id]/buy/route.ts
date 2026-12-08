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

  const result = await prisma.$transaction(async (tx) => {
    const wallet = await tx.userWallet.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, coins: 0 },
    });

    const owned = await tx.userTomatoStyle.findUnique({
      where: { userId_styleId: { userId: user.id, styleId: id } },
    });
    if (owned || style.price === 0) {
      await tx.userTomatoStyle.upsert({
        where: { userId_styleId: { userId: user.id, styleId: id } },
        update: {},
        create: { userId: user.id, styleId: id },
      });
      return { coins: wallet.coins, owned: true };
    }

    if (wallet.coins < style.price) {
      return { error: "Not enough coins", coins: wallet.coins };
    }

    const nextWallet = await tx.userWallet.update({
      where: { userId: user.id },
      data: { coins: { decrement: style.price } },
    });
    await tx.userTomatoStyle.create({ data: { userId: user.id, styleId: id } });
    await tx.coinLedger.create({
      data: { userId: user.id, amount: -style.price, reason: "buy_tomato_style", refId: id },
    });
    return { coins: nextWallet.coins, owned: true };
  });

  if ("error" in result) return NextResponse.json(result, { status: 400 });
  return NextResponse.json({ ok: true, ...result });
}
