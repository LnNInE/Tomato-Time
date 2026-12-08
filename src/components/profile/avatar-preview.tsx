"use client";
/* eslint-disable @next/next/no-img-element -- avatar sources can be preset or legacy URLs */

import { useState } from "react";
import { MagnifyingGlassPlus } from "@phosphor-icons/react";
import { AppAvatar } from "@/components/ui/app-avatar";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { resolveAvatarSrc } from "@/lib/avatar-presets";
import { cn } from "@/lib/utils";

export function AvatarPreview({ image, name, className }: { image: string | null; name: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const resolved = resolveAvatarSrc({ image, name });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button type="button" onClick={() => setOpen(true)} className={cn("group relative shrink-0 rounded-full outline-none ring-primary/70 focus-visible:ring-2", className)} aria-label="放大查看头像">
        <AppAvatar image={image} name={name} size="lg" className="h-full w-full" />
        <span className="absolute inset-0 grid place-items-center rounded-full bg-black/30 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <MagnifyingGlassPlus className="size-7 text-white drop-shadow-md" weight="bold" />
        </span>
      </button>
      <DialogContent className="border-white/12 bg-black/80 p-4 sm:max-w-lg" showCloseButton>
        <DialogTitle className="sr-only">{name}的头像</DialogTitle>
        <img src={resolved.src} alt={`${name}的头像`} className="mx-auto aspect-square max-h-[72dvh] w-full rounded-3xl object-cover" />
      </DialogContent>
    </Dialog>
  );
}
