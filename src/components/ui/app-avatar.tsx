"use client";
/* eslint-disable @next/next/no-img-element -- avatar source can fall back after a load error */

import { resolveAvatarSrc, USER_AVATAR_PRESETS } from "@/lib/avatar-presets";
import { cn } from "@/lib/utils";

interface Props {
  image: string | null | undefined;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function sizeClass(size: Props["size"]) {
  switch (size) {
    case "sm":
      return "h-7 w-7";
    case "lg":
      return "h-20 w-20";
    case "md":
    default:
      return "h-9 w-9";
  }
}

export function AppAvatar({ image, name, size = "md", className }: Props) {
  const { src } = resolveAvatarSrc({ image, name });

  return (
    <div
      className={cn(
        "relative flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-foreground/[0.06]",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.12)]",
        sizeClass(size),
        className
      )}
      title={name}
    >
      <img
        src={src}
        alt={name}
        draggable={false}
        loading="lazy"
        decoding="async"
        className="h-full w-full rounded-full object-cover"
        onError={(e) => {
          const el = e.currentTarget;
          if (el.dataset.fallback === "1") {
            el.style.display = "none";
            return;
          }
          let hash = 0;
          const s = name || "?";
          for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
          el.dataset.fallback = "1";
          el.src = USER_AVATAR_PRESETS[hash % USER_AVATAR_PRESETS.length].src;
        }}
      />
    </div>
  );
}

export { USER_AVATAR_PRESETS as AVATAR_PRESETS };
