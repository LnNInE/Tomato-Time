import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { VALID_AVATAR_IDS } from "@/lib/avatar-presets";

function normalizeText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length > maxLength) return trimmed.slice(0, maxLength);
  return trimmed;
}

function isAllowedImage(value: string | null) {
  if (!value) return true;
  return VALID_AVATAR_IDS.has(value) || /^(https?:|\/|data:image\/)/i.test(value);
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as
    | { name?: unknown; bio?: unknown; image?: unknown }
    | null;

  const name = normalizeText(body?.name, 40);
  const bio = normalizeText(body?.bio, 160);
  const image = typeof body?.image === "string" ? body.image.trim() : null;

  if (!name) {
    return NextResponse.json({ error: "昵称不能为空" }, { status: 400 });
  }
  if (!isAllowedImage(image)) {
    return NextResponse.json({ error: "头像格式不支持" }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      bio: bio || null,
      image: image || null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      bio: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ user: updated });
}
