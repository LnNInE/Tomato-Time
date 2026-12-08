import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Coins, Orange, Timer } from "@phosphor-icons/react/dist/ssr";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { AvatarPreview } from "@/components/profile/avatar-preview";
import { PostCard } from "@/components/social/post-card";
import { FollowButton } from "@/components/social/follow-button";
import { TomatoGarden } from "@/components/profile/tomato-garden";
import { FollowListDialog } from "@/components/profile/follow-list-dialog";
import { startOfShanghaiMonth } from "@/lib/week";

export default async function PublicProfilePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string }> }) {
  const currentUser = await requireAuth();
  const { id } = await params;
  const { from } = await searchParams;
  const monthStart = startOfShanghaiMonth();
  const [profile, following, followedByProfile, followers, followingUsers, monthRecords, wallet, focus, tomatoTotal] = await Promise.all([
    prisma.user.findUnique({ where: { id }, select: { id: true, name: true, image: true, bio: true } }),
    prisma.follow.findUnique({ where: { followerId_followingId: { followerId: currentUser.id, followingId: id } } }),
    prisma.follow.findUnique({ where: { followerId_followingId: { followerId: id, followingId: currentUser.id } } }),
    prisma.follow.findMany({
      where: { followingId: id }, orderBy: { createdAt: "desc" },
      select: { follower: { select: { id: true, name: true, image: true, bio: true } } },
    }),
    prisma.follow.findMany({
      where: { followerId: id }, orderBy: { createdAt: "desc" },
      select: { following: { select: { id: true, name: true, image: true, bio: true } } },
    }),
    prisma.studyRecord.findMany({ where: { userId: id, date: { gte: monthStart } }, select: { totalMinutes: true } }),
    prisma.userWallet.findUnique({ where: { userId: id }, include: { activeStyle: true } }),
    prisma.studyRecord.aggregate({ where: { userId: id }, _sum: { totalMinutes: true } }),
    prisma.weeklyTomato.aggregate({ where: { userId: id }, _sum: { tomatoCount: true } }),
  ]);
  if (!profile) notFound();
  const isOwner = profile.id === currentUser.id;
  const isFriend = Boolean(following && followedByProfile);
  const posts = await prisma.post.findMany({
    where: { userId: id, ...(isOwner ? {} : { visibility: { in: isFriend ? ["public", "friends"] : ["public"] } }) },
    orderBy: { createdAt: "desc" }, take: 30,
    include: { user: { select: { id: true, name: true, image: true } }, images: { orderBy: { position: "asc" } }, likes: { select: { userId: true } }, comments: { take: 3, orderBy: { createdAt: "asc" }, include: { user: { select: { id: true, name: true, image: true } } } }, _count: { select: { likes: true, comments: true } } },
  });
  const style = wallet?.activeStyle;
  const monthlyTomatoes = monthRecords.reduce((sum, record) => sum + Math.floor(record.totalMinutes / 15), 0);
  const totalMinutes = Math.round(focus._sum.totalMinutes ?? 0);

  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-6xl px-4 pb-28 pt-24 text-white md:px-8 lg:pb-12 lg:pt-24">
      {from === "social" && <Link href="/social" className="relative z-10 mb-4 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-white/55 transition hover:bg-white/8 hover:text-white"><ArrowLeft className="size-4" />返回动态</Link>}
      <section className="relative min-h-[400px]">
        <TomatoGarden count={monthlyTomatoes} color={style?.color} accent={style?.accent} />
        <div className="relative flex min-h-[340px] items-end p-6 md:p-8">
          <div className="flex w-full flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center gap-4 [text-shadow:0_4px_18px_rgba(0,0,0,0.65)]"><AvatarPreview image={profile.image} name={profile.name} className="size-20" /><div><h1 className="text-3xl font-semibold">{profile.name}</h1><p className="mt-2 max-w-xl text-sm text-white/68">{profile.bio || "这个人还没有写简介。"}</p></div></div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              {!isOwner && <FollowButton userId={profile.id} initialFollowing={Boolean(following)} />}
              <FollowListDialog following={followingUsers.map((item) => item.following)} followers={followers.map((item) => item.follower)} currentUserId={currentUser.id} />
              <div className="flex gap-3 text-xs [text-shadow:0_3px_14px_rgba(0,0,0,0.7)]">
                <Stat icon={Orange} value={tomatoTotal._sum.tomatoCount ?? 0} label="番茄数" />
                <Stat icon={Coins} value={wallet?.coins ?? 0} label="金币" />
                <Stat icon={Timer} value={formatFocusTime(totalMinutes)} label="专注时长" />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mt-8"><h2 className="mb-4 text-lg font-semibold">动态</h2><div className="space-y-4">{posts.length === 0 ? <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-9 text-center text-sm text-white/40">暂时没有可见的动态。</div> : posts.map((post) => <PostCard key={post.id} currentUserId={currentUser.id} post={{ ...post, likedByMe: post.likes.some((like) => like.userId === currentUser.id), followedByMe: Boolean(following) }} />)}</div></section>
    </main>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Orange; value: string | number; label: string }) {
  return <div className="min-w-20 px-2 py-1 text-center"><Icon className="mx-auto size-4 text-primary" /><p className="mt-1 font-semibold tabular-nums">{value}</p><p className="text-[10px] text-white/48">{label}</p></div>;
}

function formatFocusTime(minutes: number) {
  if (minutes < 60) return `${minutes} 分钟`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours}时${remainder}分` : `${hours} 小时`;
}
