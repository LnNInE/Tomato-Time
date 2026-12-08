import { Coins, Orange, Timer } from "@phosphor-icons/react/dist/ssr";
import { AvatarPreview } from "@/components/profile/avatar-preview";
import { PostCard } from "@/components/social/post-card";
import { TomatoGarden } from "@/components/profile/tomato-garden";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { ProfileEditor } from "./profile-editor";
import { FollowListDialog } from "@/components/profile/follow-list-dialog";
import { startOfShanghaiMonth } from "@/lib/week";

export default async function ProfilePage() {
  const authUser = await requireAuth();
  const monthStart = startOfShanghaiMonth();
  const [user, focus, tomatoTotal, monthRecords, wallet, followers, following, posts] = await Promise.all([
    prisma.user.findUnique({ where: { id: authUser.id }, select: { id: true, name: true, email: true, image: true, bio: true, createdAt: true } }),
    prisma.studyRecord.aggregate({ where: { userId: authUser.id }, _sum: { totalMinutes: true } }),
    prisma.weeklyTomato.aggregate({ where: { userId: authUser.id }, _sum: { tomatoCount: true } }),
    prisma.studyRecord.findMany({ where: { userId: authUser.id, date: { gte: monthStart } }, select: { totalMinutes: true } }),
    prisma.userWallet.findUnique({ where: { userId: authUser.id }, include: { activeStyle: true } }),
    prisma.follow.findMany({
      where: { followingId: authUser.id }, orderBy: { createdAt: "desc" },
      select: { follower: { select: { id: true, name: true, image: true, bio: true } } },
    }),
    prisma.follow.findMany({
      where: { followerId: authUser.id }, orderBy: { createdAt: "desc" },
      select: { following: { select: { id: true, name: true, image: true, bio: true } } },
    }),
    prisma.post.findMany({
      where: { userId: authUser.id },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        user: { select: { id: true, name: true, image: true } },
        images: { orderBy: { position: "asc" } },
        likes: { select: { userId: true } },
        comments: { take: 3, orderBy: { createdAt: "asc" }, include: { user: { select: { id: true, name: true, image: true } } } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
  ]);
  if (!user) return null;

  const style = wallet?.activeStyle;
  const monthlyTomatoes = monthRecords.reduce((sum, record) => sum + Math.floor(record.totalMinutes / 15), 0);
  const totalMinutes = Math.round(focus._sum.totalMinutes ?? 0);

  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-6xl px-4 pb-28 pt-24 text-white md:px-8 lg:pb-12 lg:pt-6">
      <section className="relative min-h-[430px]">
        <TomatoGarden count={monthlyTomatoes} color={style?.color} accent={style?.accent} />
        <div className="relative flex min-h-[430px] flex-col justify-end px-2 py-8 md:px-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center gap-4 [text-shadow:0_4px_18px_rgba(0,0,0,0.65)]">
              <AvatarPreview image={user.image} name={user.name} className="size-20" />
              <div>
                <ProfileEditor user={user} />
                <h1 className="mt-2 text-3xl font-semibold">{user.name}</h1>
                <p className="mt-2 max-w-xl text-sm text-white/68">{user.bio || "专注正在慢慢长成看得见的样子。"}</p>
              </div>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <div className="flex gap-5 text-xs [text-shadow:0_3px_14px_rgba(0,0,0,0.7)]">
                <FollowListDialog following={following.map((item) => item.following)} followers={followers.map((item) => item.follower)} currentUserId={authUser.id} />
              </div>
              <div className="flex gap-3 text-xs [text-shadow:0_3px_14px_rgba(0,0,0,0.7)]">
                <Stat icon={Orange} value={tomatoTotal._sum.tomatoCount ?? 0} label="番茄数" />
                <Stat icon={Coins} value={wallet?.coins ?? 0} label="金币" />
                <Stat icon={Timer} value={formatFocusTime(totalMinutes)} label="专注时长" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mt-8">
        <h2 className="mb-4 text-lg font-semibold">我的动态</h2>
        <div className="space-y-4">
          {posts.length === 0
            ? <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-9 text-center text-sm text-white/40 backdrop-blur-sm">还没有发布动态。</div>
            : posts.map((post) => <PostCard key={post.id} currentUserId={user.id} post={{ ...post, likedByMe: post.likes.some((like) => like.userId === user.id), followedByMe: false }} />)}
        </div>
      </section>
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
