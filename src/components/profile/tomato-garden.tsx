"use client";

import { useEffect } from "react";
import { enableTomatoMotionSensors, TomatoPhysics } from "@/components/focus-room/tomato-physics";

export function TomatoGarden({ count, color = "#ef4444", accent = "#f97316" }: { count: number; color?: string; accent?: string }) {
  useEffect(() => {
    const enableMotion = () => enableTomatoMotionSensors();
    window.addEventListener("pointerdown", enableMotion, { once: true });
    return () => window.removeEventListener("pointerdown", enableMotion);
  }, []);

  return (
    <TomatoPhysics
      count={count}
      color={color}
      accent={accent}
      speedScale={0.48}
      sizeScale={1.3}
      maxTomatoes={72}
    />
  );
}
