import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { canViewPost } from "@/lib/social-privacy";
import { createNotification } from "@/lib/notification";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null) as { content?: unknown; replyToId?: unknown } | null;
  const content = typeof body?.content === "string" ? body.content.trim().slice(0, 500) : "";
  const replyToId = typeof body?.replyToId === "string" ? body.replyToId : null;
  if (!content) return NextResponse.json({ error: "Comment is required" }, { status: 400 });

  const post = await prisma.post.findUnique({ where: { id }, select: { id: true, userId: true, visibility: true } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (!(await canViewPost(user.id, post))) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  let replyTargetUserId: string | null = null;
  if (replyToId) {
    const target = await prisma.postComment.findFirst({ where: { id: replyToId, postId: id }, select: { id: true, userId: true } });
    if (!target) return NextResponse.json({ error: "Reply target not found" }, { status: 400 });
    replyTargetUserId = target.userId;
  }

  await prisma.postComment.create({
    data: { postId: id, userId: user.id, content, replyToId },
  });

  if (replyTargetUserId && replyTargetUserId !== user.id) {
    void createNotification({
      userId: replyTargetUserId,
      type: "reply",
      title: "你的评论收到了回复",
      content: `${user.name || "一位用户"} 回复了你：${content}`,
      actionUrl: `/social/${id}`,
      deduplicateDaily: false,
    });
  } else if (!replyTargetUserId && post.userId !== user.id) {
    void createNotification({
      userId: post.userId,
      type: "comment",
      title: "你的动态收到了评论",
      content: `${user.name || "一位用户"} 评论了你：${content}`,
      actionUrl: `/social/${id}`,
      deduplicateDaily: false,
    });
  }

  revalidatePath("/social");
  revalidatePath(`/social/${id}`);
  return NextResponse.json({ ok: true });
}
