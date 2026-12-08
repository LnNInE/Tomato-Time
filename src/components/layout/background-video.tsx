"use client";

import { useEffect, useState } from "react";
import { useScene, type SceneType } from "@/context/scene-context";

const SCENE_VIDEO: Record<SceneType, string> = {
  cloud: "/background/cloud.mp4",
  sakura: "/background/sakura.mp4",
  snow: "/background/snow.mp4",
};

export function BackgroundVideo() {
  const { scene, copy } = useScene();
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);

  useEffect(() => {
    const connection = (navigator as unknown as {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slowNetwork = connection?.saveData || connection?.effectiveType === "slow-2g" || connection?.effectiveType === "2g";
    if (reducedMotion || slowNetwork || window.innerWidth <= 768) return;

    const loadVideo = () => setShouldPlayVideo(true);
    const loadTimer = window.setTimeout(loadVideo, 700);
    return () => window.clearTimeout(loadTimer);
  }, []);

  return (
    <div className="bg-video animate-[bg-fade-in_520ms_ease]" aria-hidden="true">
      {shouldPlayVideo && (
        <SceneVideo key={scene} src={SCENE_VIDEO[scene]} title={copy.sceneHint} />
      )}
      <div className="bg-video__drift" />
      <div className="bg-video__glow" />
    </div>
  );
}

function SceneVideo({ src, title }: { src: string; title: string }) {
  const [ready, setReady] = useState(false);

  return (
    <video
      className="bg-video__media"
      data-ready={ready}
      src={src}
      title={title}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      onCanPlay={() => setReady(true)}
    />
  );
}
