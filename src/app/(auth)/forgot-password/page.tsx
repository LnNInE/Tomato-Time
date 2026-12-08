"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, EnvelopeSimple, Sparkle } from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);

    try {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (result.error) {
        toast.error("暂时无法发送重置邮件，请稍后再试");
        return;
      }

      setSubmitted(true);
    } catch {
      toast.error("请求失败，请检查网络后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-7">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">
          <Sparkle className="size-3" weight="fill" />
          <span>找回账号</span>
        </div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-foreground">重置你的密码</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          输入注册邮箱，我们会发送一封密码重置邮件。
        </p>
      </div>

      {submitted ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-primary/20 bg-primary/8 p-5 text-sm leading-6 text-foreground/80">
            如果该邮箱已注册，重置链接会在几分钟内发送至
            <span className="mx-1 font-semibold text-foreground">{email}</span>。
            链接将在 1 小时后失效，请同时检查垃圾邮件目录。
          </div>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="h-11 w-full rounded-xl border border-border bg-background/40 text-sm font-medium text-foreground transition-colors hover:bg-foreground/5"
          >
            重新输入邮箱
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reset-email" className="block text-xs font-medium text-foreground/70">注册邮箱</label>
            <div className="relative">
              <EnvelopeSimple className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/55" />
              <input
                id="reset-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="h-12 w-full rounded-xl border border-border/80 bg-background/40 pl-11 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/40 focus:border-primary/60 focus:bg-background/70 focus:ring-4 focus:ring-primary/10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                发送中…
              </span>
            ) : (
              <>
                发送重置邮件
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" weight="bold" />
              </>
            )}
          </button>
        </form>
      )}

      <Link href="/login" className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="size-4" />
        返回登录
      </Link>
    </div>
  );
}
