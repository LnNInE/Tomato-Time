import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { PostCard } from "@/components/social/post-card";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { canViewPost } from "@/lib/social-privacy";

export default async function SocialPostPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  const { id } = await params;
  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, image: true } },
      images: { orderBy: { position: "asc" } },
      likes: { select: { userId: true } },
      comments: {
        orderBy: { createdAt: "asc" },
        include: {
          user: { select: { id: true, name: true, image: true } },
          replyTo: { select: { id: true, user: { select: { id: true, name: true } } } },
        },
      },
      _count: { select: { likes: true, comments: true } },
    },
  });

  if (!post || !(await canViewPost(user.id, post))) notFound();

  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-[760px] px-4 pb-32 pt-24 text-white md:px-8 lg:pb-12 lg:pt-24">
      <Link href="/social" className="mb-5 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-white/55 transition hover:bg-white/8 hover:text-white">
        <ArrowLeft className="size-4" />返回动态
      </Link>
      <PostCard detail fromSocial currentUserId={user.id} post={{ ...post, likedByMe: post.likes.some((like) => like.userId === user.id) }} />
    </main>
  );
}
