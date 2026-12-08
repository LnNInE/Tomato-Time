"use client";

import { Cloud, Flower, Snowflake } from "@phosphor-icons/react";
import { useScene, type SceneType } from "@/context/scene-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const SCENES: Array<{
  value: SceneType;
  label: string;
  Icon: typeof Cloud;
}> = [
  { value: "cloud", label: "云层", Icon: Cloud },
  { value: "sakura", label: "樱花", Icon: Flower },
  { value: "snow", label: "雪日", Icon: Snowflake },
];

export function SceneSwitcher() {
  const { scene, setScene, copy } = useScene();
  const active = SCENES.find((item) => item.value === scene) ?? SCENES[0];
  const ActiveIcon = active.Icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`切换场景，当前为${copy.labelLong}`}
        className="scene-switcher-trigger flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-white/72 transition-colors hover:bg-white/10 hover:text-white"
      >
        <ActiveIcon className="size-4" weight="fill" />
        <span className="hidden xl:inline">{active.label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="scene-switcher-menu w-36 rounded-xl border border-white/10 bg-background/95 p-1 shadow-2xl backdrop-blur-2xl">
        {SCENES.map(({ value, label, Icon }) => (
          <DropdownMenuItem
            key={value}
            onClick={() => setScene(value)}
            className={cn(
              "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors focus:bg-white/6 focus:text-white",
              scene === value ? "bg-primary/16 text-primary" : "text-white/70 hover:bg-white/6 hover:text-white",
            )}
          >
            <Icon className="size-4" weight={scene === value ? "fill" : "regular"} />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
