"use client";
/* eslint-disable react-hooks/set-state-in-effect -- initial shop data is loaded from the authenticated API */

import { useCallback, useEffect, useState, useTransition } from "react";
import { Check, Coins, Orange, ShoppingBag } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type StyleItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  color: string;
  accent: string;
  owned: boolean;
};

type ShopData = {
  wallet: { coins: number; activeStyleId: string | null };
  styles: StyleItem[];
};

export function TomatoShop() {
  const [data, setData] = useState<ShopData | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const load = useCallback(async () => {
    const response = await fetch("/api/social/wallet");
    if (response.ok) setData(await response.json() as ShopData);
  }, []);

  useEffect(() => { void load(); }, [load]);

  function act(style: StyleItem) {
    startTransition(async () => {
      setMessage(null);
      const action = style.owned ? "equip" : "buy";
      const response = await fetch(`/api/social/styles/${style.id}/${action}`, { method: "POST" });
      const result = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) {
        setMessage(result?.error === "Not enough coins" ? "金币还不够，再专注一会儿吧。" : "操作失败，请稍后再试。");
        return;
      }
      await load();
      setMessage(style.owned ? `已换上「${style.name}」` : `已兑换「${style.name}」`);
    });
  }

  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-5xl px-4 pb-28 pt-24 text-white md:px-8 lg:pb-12 lg:pt-6">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary/70">Tomato shop</p>
          <h1 className="mt-2 text-3xl font-semibold">番茄商店</h1>
          <p className="mt-2 text-sm text-white/48">专注 1 分钟获得 1 金币，兑换的样式会出现在你的主页。</p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/12 bg-white/8 px-4 py-2.5 backdrop-blur-xl">
          <Coins className="size-5 text-amber-300" weight="fill" />
          <span className="font-semibold tabular-nums">{data?.wallet.coins ?? 0}</span>
          <span className="text-xs text-white/45">金币</span>
        </div>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(data?.styles ?? []).map((style) => {
          const active = (data?.wallet.activeStyleId ?? "classic") === style.id;
          return (
            <article key={style.id} className={cn("group rounded-3xl border bg-white/[0.035] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.16)] backdrop-blur-md transition", active ? "border-primary/55 bg-primary/[0.055]" : "border-white/12 hover:border-white/24 hover:bg-white/[0.055]")}>
              <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl border border-white/8 bg-white/[0.025] backdrop-blur-sm">
                <div className="absolute inset-0 opacity-30" style={{ background: `radial-gradient(circle at 50% 60%, ${style.accent}, transparent 58%)` }} />
                <Orange className="relative size-24 transition duration-300 group-hover:scale-110 group-hover:-rotate-6" weight="fill" style={{ color: style.color }} />
              </div>
              <div className="mt-5 flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{style.name}</h2>
                  <p className="mt-1 min-h-10 text-xs leading-5 text-white/43">{style.description}</p>
                </div>
                {active && <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" weight="bold" /></span>}
              </div>
              <button type="button" disabled={isPending || active} onClick={() => act(style)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-white/12 bg-white/8 px-4 py-2.5 text-sm font-medium transition hover:bg-white/14 disabled:opacity-45">
                {style.owned ? active ? "使用中" : "使用这个样式" : <><ShoppingBag className="size-4" />{style.price} 金币兑换</>}
              </button>
            </article>
          );
        })}
      </section>
      {message && <p className="mt-5 text-center text-sm text-primary">{message}</p>}
    </main>
  );
}
