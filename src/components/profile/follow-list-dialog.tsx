"use client";

import Link from "next/link";
import { useState } from "react";
import { AppAvatar } from "@/components/ui/app-avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface FollowListUser {
  id: string;
  name: string;
  image: string | null;
  bio: string | null;
}

interface Props {
  following: FollowListUser[];
  followers: FollowListUser[];
  currentUserId: string;
}

export function FollowListDialog({ following, followers, currentUserId }: Props) {
  const [open, setOpen] = useState<"following" | "followers" | null>(null);
  const users = open === "following" ? following : followers;
  const title = open === "following" ? "关注" : "粉丝";

  return (
    <>
      <div className="flex gap-5 text-xs [text-shadow:0_3px_14px_rgba(0,0,0,0.7)]">
        <button type="button" onClick={() => setOpen("following")} className="text-center transition-opacity hover:opacity-75">
          <p className="font-semibold tabular-nums">{following.length}</p><p className="text-[10px] text-white/48">关注</p>
        </button>
        <button type="button" onClick={() => setOpen("followers")} className="text-center transition-opacity hover:opacity-75">
          <p className="font-semibold tabular-nums">{followers.length}</p><p className="text-[10px] text-white/48">粉丝</p>
        </button>
      </div>
      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent className="max-h-[min(32rem,calc(100dvh-2rem))] gap-3 border-white/10 bg-background/95 text-foreground backdrop-blur-xl">
          <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
          {users.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">暂无{title}</p>
          ) : (
            <div className="max-h-96 space-y-1 overflow-y-auto pr-1">
              {users.map((member) => (
                <Link key={member.id} href={member.id === currentUserId ? "/profile" : `/u/${member.id}`} onClick={() => setOpen(null)} className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-foreground/[0.06]">
                  <AppAvatar image={member.image} name={member.name} />
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{member.name}</span>{member.bio && <span className="block truncate text-xs text-muted-foreground">{member.bio}</span>}</span>
                </Link>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
