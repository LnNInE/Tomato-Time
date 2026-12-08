import { prisma } from "@/lib/prisma";

export async function canViewPost(viewerId: string, post: { userId: string; visibility: string }) {
  if (post.userId === viewerId || post.visibility === "public") return true;
  if (post.visibility !== "friends") return false;
  const [viewerFollowsAuthor, authorFollowsViewer] = await Promise.all([
    prisma.follow.findUnique({ where: { followerId_followingId: { followerId: viewerId, followingId: post.userId } }, select: { followerId: true } }),
    prisma.follow.findUnique({ where: { followerId_followingId: { followerId: post.userId, followingId: viewerId } }, select: { followerId: true } }),
  ]);
  return Boolean(viewerFollowsAuthor && authorFollowsViewer);
}
