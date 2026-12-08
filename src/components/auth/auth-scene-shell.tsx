"use client";

import Link from "next/link";
import { Leaf } from "@phosphor-icons/react";
import { AuthMediaBackground } from "@/components/auth/auth-media-background";

export function AuthSceneShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-login-shell">
      <AuthMediaBackground />

      <Link href="/login" className="auth-login-brand" aria-label="Tomato Time">
        <span>
          <Leaf className="size-5" weight="fill" />
        </span>
        Tomato Time
      </Link>

      <section className="auth-login-stage">
        <div className="auth-login-card">{children}</div>
      </section>
    </main>
  );
}
