import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
const MAX_CONTENT = 1000;

function cleanText(value: unknown, max = MAX_CONTENT) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope") ?? "all";
  const authorId = searchParams.get("userId") ?? undefined;
  const take = Math.min(Math.max(Number(searchParams.get("take") ?? 20), 1), 50);

  const [outgoing, incoming] = await Promise.all([
    prisma.follow.findMany({ where: { followerId: user.id }, select: { followingId: true } }),
    prisma.follow.findMany({ where: { followingId: user.id }, select: { followerId: true } }),
  ]);
  const incomingSet = new Set(incoming.map((item) => item.followerId));
  const friendIds = outgoing.map((item) => item.followingId).filter((id) => incomingSet.has(id));
  let userIds: string[] | undefined;
  if (scope === "following") {
    userIds = [user.id, ...outgoing.map((item) => item.followingId)];
  }

  const posts = await prisma.post.findMany({
    where: {
      AND: [
        ...(authorId ? [{ userId: authorId }] : []),
        ...(userIds ? [{ userId: { in: userIds } }] : []),
        { OR: [{ visibility: "public" }, { userId: user.id }, { visibility: "friends", userId: { in: friendIds } }] },
      ],
    },
    take,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, image: true, bio: true } },
      images: { orderBy: { position: "asc" } },
      likes: { select: { userId: true } },
      comments: {
        take: 3,
        orderBy: { createdAt: "asc" },
        include: { user: { select: { id: true, name: true, image: true } } },
      },
      _count: { select: { likes: true, comments: true } },
    },
  });

  return NextResponse.json({
    posts: posts.map((post) => ({
      ...post,
      likedByMe: post.likes.some((like) => like.userId === user.id),
      likes: undefined,
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null) as {
    content?: unknown;
    visibility?: unknown;
  } | null;

  const content = cleanText(body?.content);
  const visibility = body?.visibility === "private" || body?.visibility === "friends" ? body.visibility : "public";

  if (!content) {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }

  const post = await prisma.post.create({
    data: {
      userId: user.id,
      content,
      visibility,
    },
    select: { id: true },
  });

  revalidatePath("/social");
  revalidatePath("/profile");
  revalidatePath(`/u/${user.id}`);
  return NextResponse.json({ ok: true, postId: post.id });
}
