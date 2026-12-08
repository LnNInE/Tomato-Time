"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, UserMinus } from "@phosphor-icons/react";

export function FollowButton({ userId, initialFollowing }: { userId: string; initialFollowing: boolean }) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [isPending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      const res = await fetch(`/api/social/users/${userId}/follow`, { method: "POST" });
      if (!res.ok) return;
      const data = await res.json() as { following: boolean };
      setFollowing(data.following);
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={toggle}
      aria-pressed={following}
      className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
    >
      {following ? <UserMinus className="size-4" weight="fill" /> : <UserPlus className="size-4" weight="fill" />}
      {following ? "已关注" : "关注"}
    </button>
  );
}
