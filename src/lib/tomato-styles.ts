import { prisma } from "@/lib/prisma";

/**
 * The built-in catalogue. Add a new object here, deploy, and it will be
 * synchronised to PostgreSQL the next time someone opens the tomato shop.
 */
export const TOMATO_STYLES = [
  {
    id: "classic",
    name: "经典番茄",
    description: "简单、醒目，适合每一次专注。",
    price: 0,
    emoji: "🍅",
    color: "#ef4444",
    accent: "#f97316",
  },
  {
    id: "gold",
    name: "日光番茄",
    description: "把稳定学习变成一点温暖的光。",
    price: 360,
    emoji: "🍅",
    color: "#f59e0b",
    accent: "#fde047",
  },
  {
    id: "berry",
    name: "莓果番茄",
    description: "适合夜晚阅读与安静复盘。",
    price: 520,
    emoji: "🍅",
    color: "#8b5cf6",
    accent: "#ec4899",
  },
  {
    id: "mint",
    name: "薄荷番茄",
    description: "清爽冷静，为长时间专注降温。",
    price: 680,
    emoji: "🍅",
    color: "#10b981",
    accent: "#67e8f9",
  },
] as const;

/** Keeps the database catalogue present even on a fresh production database. */
export async function ensureTomatoStyles() {
  await Promise.all(
    TOMATO_STYLES.map(({ id, ...style }) =>
      prisma.tomatoStyle.upsert({
        where: { id },
        create: { id, ...style },
        update: style,
      })
    )
  );
}
