import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { PostComposer } from "@/components/social/post-composer";
import { PostCard } from "@/components/social/post-card";

export default async function SocialPage() {
  const user = await requireAuth();
  const [outgoing, incoming] = await Promise.all([
    prisma.follow.findMany({ where: { followerId: user.id }, select: { followingId: true } }),
    prisma.follow.findMany({ where: { followingId: user.id }, select: { followerId: true } }),
  ]);
  const followingIds = outgoing.map((item) => item.followingId);
  const incomingSet = new Set(incoming.map((item) => item.followerId));
  const friendIds = followingIds.filter((id) => incomingSet.has(id));
  const posts = await prisma.post.findMany({
    where: {
      OR: [
        { visibility: "public" },
        { userId: user.id },
        { visibility: "friends", userId: { in: friendIds } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 30,
    include: {
      user: { select: { id: true, name: true, image: true } },
      images: { orderBy: { position: "asc" } },
      likes: { select: { userId: true } },
      comments: { take: 3, orderBy: { createdAt: "asc" }, include: { user: { select: { id: true, name: true, image: true } } } },
      _count: { select: { likes: true, comments: true } },
    },
  });
  const followingSet = new Set(followingIds);

  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-[760px] px-4 pb-32 pt-24 text-white md:px-8 lg:pb-12 lg:pt-24">
      <header className="mb-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary/70">Social feed</p>
          <h1 className="mt-2 text-3xl font-semibold">动态</h1>
        </div>
      </header>
      <PostComposer />
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="rounded-3xl border border-white/12 bg-white/[0.07] p-10 text-center text-sm text-white/45 backdrop-blur-2xl">还没有动态，点击右下角的小笔分享第一条。</div>
        ) : posts.map((post) => (
          <PostCard fromSocial key={post.id} currentUserId={user.id} post={{ ...post, likedByMe: post.likes.some((like) => like.userId === user.id), followedByMe: followingSet.has(post.user.id) }} />
        ))}
      </div>
    </main>
  );
}
