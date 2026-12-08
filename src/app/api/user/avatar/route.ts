import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { VALID_AVATAR_IDS } from "@/lib/avatar-presets";

async function latestHistory(userId: string) {
  return prisma.avatarChange.findFirst({
    where: { userId, image: { not: null } },
    orderBy: { createdAt: "desc" },
  });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const history = await latestHistory(user.id);
  return NextResponse.json({ image: user.image, previous: history?.image ?? null });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { avatar } = (await req.json()) as { avatar?: unknown };
  if (typeof avatar !== "string" || !VALID_AVATAR_IDS.has(avatar)) {
    return NextResponse.json({ error: "Invalid avatar" }, { status: 400 });
  }

  const oldImage = user.image;
  await prisma.user.update({ where: { id: user.id }, data: { image: avatar } });
  if (oldImage && oldImage !== avatar) {
    await prisma.avatarChange.create({ data: { userId: user.id, image: oldImage } });
  }

  return NextResponse.json({ ok: true, image: avatar });
}
