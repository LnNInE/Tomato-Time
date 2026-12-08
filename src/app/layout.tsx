import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import ClickSpark from "@/components/landing/ClickSpark";
import { BackgroundVideo } from "@/components/layout/background-video";
import { SceneOverlay } from "@/components/layout/scene-overlay";
import { SceneProvider } from "@/context/scene-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "This is tomato - 专注学习番茄钟",
  description: "用番茄钟、计划、任务、打卡、统计和学习动态建立稳定的成长节奏。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark h-full antialiased" data-scene="cloud" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <SceneProvider>
          <BackgroundVideo />
          <SceneOverlay />

          <div className="relative z-10 flex flex-1 flex-col">
            <ClickSpark sparkCount={8} sparkSize={10} sparkRadius={18} duration={450}>
              {children}
            </ClickSpark>
          </div>
          <Toaster closeButton />
        </SceneProvider>
      </body>
    </html>
  );
}
