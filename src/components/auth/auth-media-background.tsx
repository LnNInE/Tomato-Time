"use client";
/* eslint-disable @next/next/no-img-element -- background assets need direct fallback handling */

import { useEffect, useState } from "react";

type LoginBackgroundAsset = {
  src: string;
  type: "image" | "video";
  mime?: string;
};

const BACKGROUND_CANDIDATES: LoginBackgroundAsset[] = [
  { src: "/auth-login-bg.mp4", type: "video", mime: "video/mp4" },
  { src: "/auth-login-bg.webm", type: "video", mime: "video/webm" },
  { src: "/auth-login-bg.png", type: "image" },
  { src: "/auth-login-bg.jpg", type: "image" },
  { src: "/auth-login-bg.jpeg", type: "image" },
  { src: "/auth-login-bg.webp", type: "image" },
];

async function assetExists(src: string) {
  try {
    const response = await fetch(src, { method: "HEAD", cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}

export function AuthMediaBackground() {
  const [asset, setAsset] = useState<LoginBackgroundAsset | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function resolveBackground() {
      for (const candidate of BACKGROUND_CANDIDATES) {
        if (await assetExists(candidate.src)) {
          if (!cancelled) setAsset(candidate);
          return;
        }
      }
    }

    resolveBackground();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="auth-login-background auth-custom-background" aria-hidden="true">
      {asset?.type === "image" ? (
        <img className="auth-custom-background__image" src={asset.src} alt="" draggable={false} />
      ) : asset?.type === "video" ? (
        <video
          key={asset.src}
          className="auth-custom-background__video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          data-ready={videoReady ? "true" : "false"}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoReady(false)}
        >
          <source src={asset.src} type={asset.mime} />
        </video>
      ) : null}

      <div className="auth-login-vignette" />
    </div>
  );
}
