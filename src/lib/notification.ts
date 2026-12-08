import { prisma } from "@/lib/prisma";

export type NotificationType =
  | "reminder"
  | "analysis"
  | "report"
  | "encouragement"
  | "system"
  | "follow"
  | "like"
  | "comment"
  | "reply";

export interface NotificationRecord {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  read: boolean;
  actionUrl: string | null;
  createdAt: string;
}

interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  actionUrl?: string;
  /** System reminders are limited to one per day; social activity is not. */
  deduplicateDaily?: boolean;
}

export async function createNotification(input: CreateNotificationInput): Promise<NotificationRecord | null> {
  try {
    if (input.deduplicateDaily !== false) {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const existingToday = await prisma.notification.findFirst({
        where: {
          userId: input.userId,
          type: input.type,
          createdAt: { gte: startOfDay },
        },
        select: { id: true },
      });

      if (existingToday) return null;
    }

    const notification = await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        content: input.content,
        actionUrl: input.actionUrl ?? null,
      },
    });

    return formatNotification(notification);
  } catch (error) {
    console.error("[notification] create failed:", error);
    return null;
  }
}

interface ListNotificationsOptions {
  type?: NotificationType;
  unreadOnly?: boolean;
  limit?: number;
  offset?: number;
}

export async function listNotifications(
  userId: string,
  options: ListNotificationsOptions = {}
): Promise<{ notifications: NotificationRecord[]; total: number }> {
  const where: Record<string, unknown> = { userId };
  if (options.type) where.type = options.type;
  if (options.unreadOnly) where.read = false;

  const [records, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: options.limit ?? 20,
      skip: options.offset ?? 0,
    }),
    prisma.notification.count({ where }),
  ]);

  return {
    notifications: records.map(formatNotification),
    total,
  };
}

export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({
    where: { userId, read: false },
  });
}

export async function markAsRead(notificationId: string, userId: string): Promise<boolean> {
  try {
    const result = await prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { read: true },
    });
    return result.count > 0;
  } catch {
    return false;
  }
}

export async function markAllAsRead(userId: string): Promise<number> {
  const result = await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
  return result.count;
}

export async function deleteNotification(notificationId: string, userId: string): Promise<boolean> {
  try {
    const result = await prisma.notification.deleteMany({
      where: { id: notificationId, userId },
    });
    return result.count > 0;
  } catch {
    return false;
  }
}

export async function cleanupOldNotifications(userId: string, olderThanDays = 30): Promise<number> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - olderThanDays);

  const result = await prisma.notification.deleteMany({
    where: {
      userId,
      read: true,
      createdAt: { lt: cutoff },
    },
  });

  return result.count;
}

function formatNotification(notification: {
  id: string;
  userId: string;
  type: string;
  title: string;
  content: string;
  read: boolean;
  actionUrl: string | null;
  createdAt: Date;
}): NotificationRecord {
  return {
    id: notification.id,
    userId: notification.userId,
    type: notification.type as NotificationType,
    title: notification.title,
    content: notification.content,
    read: notification.read,
    actionUrl: notification.actionUrl,
    createdAt: notification.createdAt.toISOString(),
  };
}
