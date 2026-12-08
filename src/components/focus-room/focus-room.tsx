"use client";

import { useEffect, useState } from "react";
import { ArrowsOut } from "@phosphor-icons/react";
import { FocusTimer } from "./focus-timer";
import { useSceneCopy } from "@/context/scene-context";

export function FocusRoom() {
  const [immersive, setImmersive] = useState(false);
  const { roomTitle, roomSlogan } = useSceneCopy();

  useEffect(() => {
    document.body.classList.toggle("focus-room-immersive", immersive);
    return () => document.body.classList.remove("focus-room-immersive");
  }, [immersive]);

  if (immersive) {
    return (
      <div className="fixed inset-0 z-[60] bg-black/18 backdrop-blur-[2px]">
        <FocusTimer onExit={() => setImmersive(false)} />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-4 pb-28 pt-24 md:px-6 lg:pb-8 lg:pt-8">
      <header className="product-header shrink-0">
        <div>
          <p className="product-eyebrow">Deep focus</p>
          <h1 className="product-title">{roomTitle}</h1>
          <p className="product-subtitle">{roomSlogan}</p>
        </div>
        <button type="button" data-tour="focus-immersive" onClick={() => setImmersive(true)} className="flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition hover:scale-[1.03] hover:bg-primary/90 active:scale-95">
          <ArrowsOut className="size-4" weight="bold" />
          沉浸模式
        </button>
      </header>
    </div>
  );
}
