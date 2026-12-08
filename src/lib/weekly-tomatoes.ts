import { prisma } from "@/lib/prisma";
import { startOfWeekMonday } from "@/lib/week";

/**
 * Earlier releases stored Monday at 00:00 UTC. The app now correctly uses
 * Monday 00:00 Asia/Shanghai (Sunday 16:00 UTC), so move a current-week
 * legacy row to the new key before it is displayed or incremented.
 */
export async function normalizeCurrentWeekTomato(userId: string, weekStart = startOfWeekMonday()) {
  const exact = await prisma.weeklyTomato.findUnique({
    where: { userId_weekStart: { userId, weekStart } },
  });
  if (exact) return exact;

  const nextWeekStart = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
  const legacy = await prisma.weeklyTomato.findFirst({
    where: { userId, weekStart: { gt: weekStart, lt: nextWeekStart } },
    orderBy: { weekStart: "asc" },
  });
  if (!legacy) return null;

  try {
    return await prisma.weeklyTomato.update({
      where: { userId_weekStart: { userId, weekStart: legacy.weekStart } },
      data: { weekStart },
    });
  } catch {
    // A concurrent focus completion may have already created the new-key row.
    return prisma.weeklyTomato.findUnique({
      where: { userId_weekStart: { userId, weekStart } },
    });
  }
}
