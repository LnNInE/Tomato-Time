"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeSlash, LockKey, Sparkle } from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const invalidToken = searchParams.get("error") === "INVALID_TOKEN" || !token;
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!token) {
      toast.error("重置链接无效或已过期");
      return;
    }
    if (password.length < 8) {
      toast.error("密码至少需要 8 位字符");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("两次输入的密码不一致");
      return;
    }

    setLoading(true);
    try {
      const result = await authClient.resetPassword({ newPassword: password, token });
      if (result.error) {
        toast.error("重置链接无效或已过期，请重新申请");
        return;
      }

      toast.success("密码已更新，请使用新密码登录");
      router.replace("/login?passwordReset=success");
    } catch {
      toast.error("密码重置失败，请稍后再试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-7">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">
          <Sparkle className="size-3" weight="fill" />
          <span>账号安全</span>
        </div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-foreground">设置新密码</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">新密码至少需要 8 位字符。</p>
      </div>

      {invalidToken ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-destructive/20 bg-destructive/8 p-5 text-sm leading-6 text-foreground/80">
            该密码重置链接无效或已经过期，请重新发送重置邮件。
          </div>
          <Link href="/forgot-password" className="flex h-12 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            重新申请重置链接
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="new-password" className="block text-xs font-medium text-foreground/70">新密码</label>
            <div className="relative">
              <LockKey className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/55" />
              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                placeholder="至少 8 位字符"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
                className="h-12 w-full rounded-xl border border-border/80 bg-background/40 pl-11 pr-12 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/40 focus:border-primary/60 focus:bg-background/70 focus:ring-4 focus:ring-primary/10"
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "隐藏密码" : "显示密码"} className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground/60 transition-colors hover:bg-foreground/5 hover:text-foreground">
                {showPassword ? <EyeSlash className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirm-password" className="block text-xs font-medium text-foreground/70">确认新密码</label>
            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              placeholder="再次输入新密码"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              minLength={8}
              className="h-12 w-full rounded-xl border border-border/80 bg-background/40 px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/40 focus:border-primary/60 focus:bg-background/70 focus:ring-4 focus:ring-primary/10"
            />
          </div>

          <button type="submit" disabled={loading} className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? (
              <span className="flex items-center gap-2"><span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />保存中…</span>
            ) : (
              <>更新密码<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" weight="bold" /></>
            )}
          </button>
        </form>
      )}

      <Link href="/login" className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="size-4" />返回登录
      </Link>
    </div>
  );
}
