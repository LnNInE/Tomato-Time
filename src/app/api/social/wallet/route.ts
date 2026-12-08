import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { startOfWeekMonday } from "@/lib/week";
import { ensureTomatoStyles } from "@/lib/tomato-styles";
import { normalizeCurrentWeekTomato } from "@/lib/weekly-tomatoes";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTomatoStyles();
  const weekStart = startOfWeekMonday();
  await normalizeCurrentWeekTomato(user.id, weekStart);

  const [wallet, styles, owned, weekly] = await Promise.all([
    prisma.userWallet.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, coins: 0 },
      include: { activeStyle: true },
    }),
    prisma.tomatoStyle.findMany({ orderBy: [{ price: "asc" }, { createdAt: "asc" }] }),
    prisma.userTomatoStyle.findMany({ where: { userId: user.id }, select: { styleId: true } }),
    prisma.weeklyTomato.findUnique({ where: { userId_weekStart: { userId: user.id, weekStart } } }),
  ]);

  const ownedIds = new Set(["classic", ...owned.map((item) => item.styleId)]);
  return NextResponse.json({
    wallet,
    weekly,
    styles: styles.map((style) => ({ ...style, owned: ownedIds.has(style.id) })),
  });
}
