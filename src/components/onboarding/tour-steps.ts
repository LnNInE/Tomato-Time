export type TourStepSide = "top" | "right" | "bottom" | "left";
export type TourStepAlign = "start" | "center" | "end";

export interface TourStepConfig {
  title: string;
  description: string;
  selector?: string;
  side?: TourStepSide;
  align?: TourStepAlign;
  data?: { expandNav?: boolean };
}

export const TOUR_ROUTE_ORDER = ["/dashboard", "/social", "/shop", "/profile"] as const;
export const TOUR_VERSION = "v5";

export const TOUR_SEGMENTS: Record<string, TourStepConfig[]> = {
  "/dashboard": [
    { title: "欢迎来到 Tomato Time", description: "从一次安静的沉浸专注开始。" },
    { title: "沉浸计时", description: "可选择正计时或倒计时，最长设置 24 小时。", selector: '[data-tour="focus-immersive"]', side: "bottom" },
  ],
  "/social": [{ title: "社交动态", description: "点击右下角的小笔，分享文字、照片或视频。", selector: "main", side: "top" }],
  "/shop": [{ title: "番茄商店", description: "用专注获得的金币兑换番茄样式。", selector: "main", side: "top" }],
  "/profile": [{ title: "个人主页", description: "本周番茄会堆积在背景中，你的动态也会展示在这里。", selector: "main", side: "top" }],
};

export function nextPageOf(page: string): string | null {
  const index = TOUR_ROUTE_ORDER.indexOf(page as (typeof TOUR_ROUTE_ORDER)[number]);
  return index < 0 ? null : TOUR_ROUTE_ORDER[index + 1] ?? null;
}

export const TOUR_STEP_INDEX = new Map<TourStepConfig, number>();
let stepIndex = 1;
for (const page of TOUR_ROUTE_ORDER) {
  for (const step of TOUR_SEGMENTS[page] ?? []) TOUR_STEP_INDEX.set(step, stepIndex++);
}
export const TOUR_TOTAL_STEPS = TOUR_STEP_INDEX.size;
