import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { createNotification } from "@/lib/notification";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (id === user.id) return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });

  const target = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: user.id, followingId: id } },
  });

  if (existing) {
    await prisma.follow.delete({
      where: { followerId_followingId: { followerId: user.id, followingId: id } },
    });
  } else {
    await prisma.follow.create({ data: { followerId: user.id, followingId: id } });
    void createNotification({
      userId: id,
      type: "follow",
      title: "你有一位新关注者",
      content: `${user.name || "一位用户"} 关注了你`,
      actionUrl: `/u/${user.id}`,
      deduplicateDaily: false,
    });
  }

  const [followersCount, followingCount] = await Promise.all([
    prisma.follow.count({ where: { followingId: id } }),
    prisma.follow.count({ where: { followerId: id } }),
  ]);

  revalidatePath("/social");
  revalidatePath("/profile");
  revalidatePath(`/u/${id}`);
  return NextResponse.json({
    ok: true,
    following: !existing,
    followersCount,
    followingCount,
  });
}
