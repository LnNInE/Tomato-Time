import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { canViewPost } from "@/lib/social-privacy";
import { createNotification } from "@/lib/notification";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id }, select: { id: true, userId: true, visibility: true } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (!(await canViewPost(user.id, post))) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const existing = await prisma.postLike.findUnique({
    where: { postId_userId: { postId: id, userId: user.id } },
  });

  if (existing) {
    await prisma.postLike.delete({ where: { postId_userId: { postId: id, userId: user.id } } });
  } else {
    await prisma.postLike.create({ data: { postId: id, userId: user.id } });
    if (post.userId !== user.id) {
      void createNotification({
        userId: post.userId,
        type: "like",
        title: "你的动态收到了点赞",
        content: `${user.name || "一位用户"} 点赞了你的动态`,
        actionUrl: `/social/${id}`,
        deduplicateDaily: false,
      });
    }
  }

  revalidatePath("/social");
  revalidatePath(`/social/${id}`);
  return NextResponse.json({ ok: true, liked: !existing });
}
