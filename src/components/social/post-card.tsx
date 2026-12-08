"use client";
/* eslint-disable @next/next/no-img-element -- post media includes user-hosted image URLs with unknown dimensions */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ChatCircle, GlobeHemisphereWest, Heart, LockSimple, UsersThree } from "@phosphor-icons/react";
import { AppAvatar } from "@/components/ui/app-avatar";
import { cn } from "@/lib/utils";

type SocialPost = {
  id: string;
  content: string;
  visibility?: string;
  createdAt: Date | string;
  likedByMe: boolean;
  followedByMe?: boolean;
  user: { id: string; name: string; image?: string | null };
  images: { id: string; url: string }[];
  comments?: {
    id: string;
    content: string;
    user: { id: string; name: string; image?: string | null };
    replyTo?: { id: string; user: { id: string; name: string } } | null;
  }[];
  _count: { likes: number; comments: number };
};

const VIDEO_EXTENSIONS = /\.(mp4|webm|mov)(?:\?|$)/i;

export function PostCard({ post, detail = false, fromSocial = false }: { post: SocialPost; currentUserId: string; detail?: boolean; fromSocial?: boolean }) {
  const router = useRouter();
  const [liked, setLiked] = useState(post.likedByMe);
  const [likes, setLikes] = useState(post._count.likes);
  const [comment, setComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ id: string; name: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function openDetail() {
    if (!detail) router.push(`/social/${post.id}`);
  }

  function toggleLike(event: React.MouseEvent) {
    event.stopPropagation();
    startTransition(async () => {
      const response = await fetch(`/api/social/posts/${post.id}/like`, { method: "POST" });
      if (!response.ok) return;
      setLiked((value) => !value);
      setLikes((value) => value + (liked ? -1 : 1));
    });
  }

  function submitComment() {
    const value = comment.trim();
    if (!value) return;
    startTransition(async () => {
      const response = await fetch(`/api/social/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: value, replyToId: replyingTo?.id }),
      });
      if (!response.ok) return;
      setComment("");
      setReplyingTo(null);
      router.refresh();
    });
  }

  const visibility = post.visibility ?? "public";
  const VisibilityIcon = visibility === "private" ? LockSimple : visibility === "friends" ? UsersThree : GlobeHemisphereWest;
  const profileHref = (userId: string) => `/u/${userId}${fromSocial ? "?from=social" : ""}`;

  return (
    <article
      className={cn("rounded-3xl border border-white/12 bg-white/[0.075] p-5 text-white shadow-2xl backdrop-blur-2xl md:p-6", !detail && "cursor-pointer transition hover:border-white/20 hover:bg-white/[0.09]")}
      onClick={openDetail}
      onKeyDown={(event) => { if (event.target === event.currentTarget && !detail && (event.key === "Enter" || event.key === " ")) openDetail(); }}
      role={detail ? undefined : "link"}
      tabIndex={detail ? undefined : 0}
    >
      <div className="flex items-start gap-3">
        <Link href={profileHref(post.user.id)} onClick={(event) => event.stopPropagation()} className="flex min-w-0 items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary/70">
          <AppAvatar image={post.user.image} name={post.user.name} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold hover:text-primary">{post.user.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/38"><span>{new Date(post.createdAt).toLocaleString("zh-CN")}</span><span>·</span><VisibilityIcon className="size-3" /></p>
          </div>
        </Link>
      </div>

      {post.content && <p className="mt-4 whitespace-pre-wrap text-[15px] leading-7 text-white/86">{post.content}</p>}
      {post.images.length > 0 && (
        <div className={cn("mt-4 grid gap-2", post.images.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
          {post.images.map((media) => (
            <div key={media.id} className="overflow-hidden rounded-2xl border border-white/10 bg-black/20">
              {VIDEO_EXTENSIONS.test(media.url)
                ? <video src={media.url} controls playsInline onClick={(event) => event.stopPropagation()} className="max-h-[520px] w-full object-cover" />
                : <img src={media.url} alt="动态图片" className="max-h-[520px] w-full object-cover" />}
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 flex items-center gap-3 border-t border-white/8 pt-4">
        <button type="button" onClick={toggleLike} disabled={isPending} className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition", liked ? "bg-rose-500/16 text-rose-200" : "bg-white/8 text-white/58 hover:text-white")}>
          <Heart className="size-4" weight={liked ? "fill" : "regular"} />{likes}
        </button>
        <button type="button" onClick={(event) => { event.stopPropagation(); if (!detail) openDetail(); }} className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-sm text-white/58 transition hover:text-white">
          <ChatCircle className="size-4" />{post._count.comments}
        </button>
      </div>

      {detail && (post.comments?.length ?? 0) > 0 && (
        <div className="mt-4 space-y-3 rounded-2xl bg-black/12 p-3">
          {post.comments?.map((item) => (
            <div key={item.id} className={cn("flex gap-2", item.replyTo && "ml-8 border-l border-white/10 pl-3")}>
              <Link href={profileHref(item.user.id)}><AppAvatar image={item.user.image} name={item.user.name} size="sm" /></Link>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-white/55"><Link href={profileHref(item.user.id)} className="font-semibold text-white/72 hover:text-primary">{item.user.name}</Link>{item.replyTo && <> 回复 <Link href={profileHref(item.replyTo.user.id)} className="text-primary/80 hover:text-primary">@{item.replyTo.user.name}</Link></>}</p>
                <p className="mt-0.5 break-words text-sm text-white/62">{item.content}</p>
                <button type="button" onClick={() => setReplyingTo({ id: item.id, name: item.user.name })} className="mt-1 text-[11px] text-white/35 transition hover:text-white/70">回复</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {detail && (
        <div className="mt-4">
          {replyingTo && <div className="mb-2 flex items-center justify-between px-3 text-xs text-white/45"><span>回复 @{replyingTo.name}</span><button type="button" onClick={() => setReplyingTo(null)} className="hover:text-white">取消</button></div>}
          <div className="flex gap-2">
            <input value={comment} onChange={(event) => setComment(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") submitComment(); }} placeholder={replyingTo ? `回复 @${replyingTo.name}…` : "写一条评论…"} className="h-10 min-w-0 flex-1 rounded-full border border-white/10 bg-white/7 px-4 text-sm text-white outline-none placeholder:text-white/28 focus:border-primary/40" />
            <button type="button" onClick={submitComment} disabled={isPending || !comment.trim()} className="rounded-full bg-white/10 px-4 text-sm text-white/68 transition hover:bg-white/15 disabled:opacity-40">发送</button>
          </div>
        </div>
      )}
    </article>
  );
}
