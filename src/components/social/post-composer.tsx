"use client";
/* eslint-disable react-hooks/set-state-in-effect -- restores an explicitly saved local draft after hydration */

import { useEffect, useState, useTransition } from "react";
import { GlobeHemisphereWest, LockSimple, PaperPlaneTilt, PencilSimple, UsersThree, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type Visibility = "public" | "friends" | "private";
const DRAFT_KEY = "social-post-draft";

export function PostComposer() {
  const [open, setOpen] = useState(false);
  const [exitMenu, setExitMenu] = useState(false);
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as { content?: string; visibility?: Visibility } | null;
      if (saved?.content) setContent(saved.content);
      if (saved?.visibility) setVisibility(saved.visibility);
    } catch {}
  }, []);

  function closeAndDiscard() {
    setOpen(false);
    setExitMenu(false);
    setContent("");
    setVisibility("public");
    localStorage.removeItem(DRAFT_KEY);
  }

  function saveAndClose() {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ content, visibility }));
    setOpen(false);
    setExitMenu(false);
  }

  function submit() {
    if (!content.trim()) return;
    startTransition(async () => {
      setError(null);
      const response = await fetch("/api/social/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, visibility }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { error?: string } | null;
        setError(result?.error ?? "发布失败，请稍后再试。");
        return;
      }
      localStorage.removeItem(DRAFT_KEY);
      setOpen(false);
      setContent("");
      setVisibility("public");
      window.location.reload();
    });
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="fixed bottom-24 right-5 z-40 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-2xl shadow-black/30 transition hover:-translate-y-1 lg:bottom-8 lg:right-8" aria-label="发表动态">
        <PencilSimple className="size-6" weight="fill" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-background/96 text-white backdrop-blur-2xl">
          <header className="relative flex h-16 shrink-0 items-center justify-between border-b border-white/8 px-4 md:px-7">
            <button type="button" onClick={() => setExitMenu(true)} className="grid size-10 place-items-center rounded-full text-white/65 transition hover:bg-white/8 hover:text-white" aria-label="退出发布">
              <X className="size-5" />
            </button>
            <h1 className="text-sm font-semibold">发表动态</h1>
            <button type="button" onClick={submit} disabled={isPending || !content.trim()} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-40">
              <PaperPlaneTilt className="size-4" weight="fill" /> 发布
            </button>
          </header>

          <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-y-auto px-5 py-7 md:px-8">
            <textarea autoFocus value={content} onChange={(event) => setContent(event.target.value.slice(0, 1000))} placeholder="此刻，你想分享什么？" className="min-h-48 w-full flex-1 resize-none bg-transparent text-lg leading-8 text-white outline-none placeholder:text-white/26" />
            {error && <p className="mb-4 text-sm text-red-300">{error}</p>}
            <div className="flex justify-end border-t border-white/8 pt-5">
              <div className="flex flex-wrap gap-2">
                <VisibilityButton active={visibility === "public"} onClick={() => setVisibility("public")} icon={GlobeHemisphereWest}>公开</VisibilityButton>
                <VisibilityButton active={visibility === "friends"} onClick={() => setVisibility("friends")} icon={UsersThree}>仅好友</VisibilityButton>
                <VisibilityButton active={visibility === "private"} onClick={() => setVisibility("private")} icon={LockSimple}>私密</VisibilityButton>
              </div>
            </div>
          </main>

          {exitMenu && (
            <div className="absolute inset-0 z-10 grid place-items-center bg-black/50 p-5 backdrop-blur-sm" onClick={() => setExitMenu(false)}>
              <div className="w-full max-w-sm rounded-3xl border border-white/12 bg-background p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
                <h2 className="text-lg font-semibold">退出编辑？</h2>
                <p className="mt-2 text-sm text-white/48">你可以保留草稿，下次继续编辑。</p>
                <div className="mt-6 space-y-2">
                  <button type="button" onClick={saveAndClose} className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">保存并退出</button>
                  <button type="button" onClick={closeAndDiscard} className="w-full rounded-full border border-white/12 px-4 py-3 text-sm text-white/68 transition hover:bg-white/8">直接退出</button>
                  <button type="button" onClick={() => setExitMenu(false)} className="w-full px-4 py-2 text-xs text-white/38">继续编辑</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

function VisibilityButton({ active, onClick, icon: Icon, children }: { active: boolean; onClick: () => void; icon: typeof GlobeHemisphereWest; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs transition", active ? "border-primary/45 bg-primary/14 text-primary" : "border-white/10 text-white/45 hover:text-white")}><Icon className="size-3.5" />{children}</button>;
}
