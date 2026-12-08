import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { startOfWeekMonday } from "@/lib/week";
import { normalizeCurrentWeekTomato } from "@/lib/weekly-tomatoes";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const month = new URL(request.url).searchParams.get("month") ?? "";
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return NextResponse.json({ error: "Invalid month" }, { status: 400 });
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (year < 2000 || year > 2100 || monthIndex < 0 || monthIndex > 11) {
    return NextResponse.json({ error: "Invalid month" }, { status: 400 });
  }

  const start = new Date(year, monthIndex, 1);
  const end = new Date(year, monthIndex + 1, 1);
  const records = await prisma.studyRecord.findMany({
    where: { userId: user.id, date: { gte: start, lt: end } },
    orderBy: { date: "asc" },
    select: { id: true, date: true, totalMinutes: true, subject: true },
  });
  return NextResponse.json({ records });
}

/** Record only a naturally completed focus session. Pauses and skips stay client-side. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null) as { durationMinutes?: unknown; sessionId?: unknown } | null;
  const durationMinutes = Number(body?.durationMinutes);
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId.trim() : "";
  if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 24 * 60 || !sessionId.startsWith("focus-") || sessionId.length > 100) {
    return NextResponse.json({ error: "Invalid focus duration" }, { status: 400 });
  }

  const now = new Date();
  const weekStart = startOfWeekMonday(now);
  await normalizeCurrentWeekTomato(user.id, weekStart);
  const [existing, currentWeekly] = await Promise.all([
    prisma.studyRecord.findFirst({
      where: { userId: user.id, sessionKey: sessionId },
      select: { id: true },
    }),
    prisma.weeklyTomato.findUnique({
      where: { userId_weekStart: { userId: user.id, weekStart } },
      select: { tomatoCount: true },
    }),
  ]);
  if (existing) {
    console.info("[focus-session] duplicate ignored", { userId: user.id, sessionId, recordId: existing.id });
    return NextResponse.json({ ok: true, duplicate: true, recordId: existing.id, durationMinutes, coins: 0, tomatoes: 0, weeklyTomatoCount: currentWeekly?.tomatoCount ?? 0 });
  }

  const coins = durationMinutes;
  const tomatoes = Math.floor(durationMinutes / 15);

  const result = await prisma.$transaction(async (tx) => {
    const created = await tx.studyRecord.create({
      data: { userId: user.id, date: now, totalMinutes: durationMinutes, sessionKey: sessionId },
    });

    await tx.userWallet.upsert({
      where: { userId: user.id },
      update: { coins: { increment: coins } },
      create: { userId: user.id, coins },
    });

    await tx.coinLedger.create({
      data: {
        userId: user.id,
        amount: coins,
        reason: "focus_complete",
        refId: created.id,
      },
    });

    const weekly = await tx.weeklyTomato.upsert({
      where: { userId_weekStart: { userId: user.id, weekStart } },
      update: { tomatoCount: { increment: tomatoes }, minutes: { increment: durationMinutes } },
      create: { userId: user.id, weekStart, tomatoCount: tomatoes, minutes: durationMinutes },
    });

    return { created, weekly };
  });

  console.info("[focus-session] completed and saved", {
    userId: user.id,
    durationMinutes,
    sessionId,
    recordId: result.created.id,
  });
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return NextResponse.json({ ok: true, recordId: result.created.id, durationMinutes, sessionId, coins, tomatoes, weeklyTomatoCount: result.weekly.tomatoCount });
}
