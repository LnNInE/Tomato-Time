"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FloppyDisk, LockKey, UserCircle } from "@phosphor-icons/react";
import { toast } from "sonner";
import { AppAvatar } from "@/components/ui/app-avatar";
import { USER_AVATAR_PRESETS } from "@/lib/avatar-presets";
import { PasswordForm } from "@/components/settings/password-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";

type EditableUser = {
  name: string;
  email: string;
  image: string | null;
  bio: string | null;
};

export function ProfileEditForm({ user, onSaved }: { user: EditableUser; onSaved?: () => void }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [bio, setBio] = useState(user.bio ?? "");
  const [image, setImage] = useState(user.image);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  function saveProfile() {
    startTransition(async () => {
      const nextEmail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(nextEmail)) {
        toast.error("请输入有效的邮箱地址");
        return;
      }

      if (nextEmail !== user.email.toLowerCase()) {
        const emailResult = await authClient.changeEmail({ newEmail: nextEmail });
        if (emailResult.error) {
          toast.error(emailResult.error.message || "邮箱修改失败，可能已被使用");
          return;
        }
      }

      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, image }),
      });
      const payload = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) {
        toast.error(payload?.error ?? "资料保存失败");
        return;
      }

      if (image) window.dispatchEvent(new CustomEvent("avatar:changed", { detail: image }));
      toast.success("个人资料已保存");
      onSaved?.();
      router.refresh();
    });
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-black/12 p-5 text-white md:p-7">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-white/8"><UserCircle className="size-5" /></span>
        <div><h2 className="font-semibold">编辑资料</h2><p className="text-xs text-white/40">账号资料与安全设置</p></div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[150px_1fr]">
        <div>
          <button type="button" onClick={() => setAvatarPickerOpen(true)} className="rounded-full outline-none ring-primary/70 transition hover:scale-[1.03] focus-visible:ring-2" aria-label="选择头像">
            <AppAvatar image={image} name={name} size="lg" className="size-24" />
          </button>
          <Dialog open={avatarPickerOpen} onOpenChange={setAvatarPickerOpen}>
            <DialogContent className="border-white/12 bg-background/95 p-5 sm:max-w-md" showCloseButton>
              <DialogTitle>选择头像</DialogTitle>
              <div className="mt-4 grid grid-cols-4 gap-3">
                {USER_AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => { setImage(preset.id); setAvatarPickerOpen(false); }}
                    className="rounded-full outline-none ring-primary transition hover:scale-105 focus-visible:ring-2"
                    aria-label={`选择头像 ${preset.id}`}
                  >
                    <AppAvatar image={preset.id} name={preset.id} size="lg" className={image === preset.id ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""} />
                  </button>
                ))}
              </div>
            </DialogContent>
          </Dialog>
          <p className="mt-2 text-[11px] text-white/38">悬停头像上传图片</p>
        </div>
        <div className="space-y-4">
          <label className="block text-xs text-white/58">昵称<Input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} className="mt-2 border-white/12 bg-white/8 text-white" /></label>
          <label className="block text-xs text-white/58">邮箱<Input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} className="mt-2 border-white/12 bg-white/8 text-white" /></label>
          <label className="block text-xs text-white/58">简介<Textarea value={bio} onChange={(event) => setBio(event.target.value)} maxLength={160} className="mt-2 min-h-24 resize-none border-white/12 bg-white/8 text-white" placeholder="写一句介绍自己的话" /><span className="mt-1 block text-right text-[11px] text-white/30">{bio.length}/160</span></label>
        </div>
      </div>

      <div className="mt-6 flex justify-end"><Button onClick={saveProfile} disabled={isPending} className="gap-2"><FloppyDisk className="size-4" />{isPending ? "保存中…" : "保存资料"}</Button></div>
      <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-7">
        <div><p className="text-sm font-medium">密码</p><p className="mt-1 text-xs text-white/38">修改后需要重新登录</p></div>
        <Dialog open={passwordOpen} onOpenChange={setPasswordOpen}>
          <Button type="button" variant="outline" onClick={() => setPasswordOpen(true)} className="gap-2"><LockKey className="size-4" />修改密码</Button>
          <DialogContent className="border-white/12 bg-background/95 p-3 sm:max-w-md" showCloseButton>
            <DialogTitle className="sr-only">修改密码</DialogTitle>
            <PasswordForm />
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
