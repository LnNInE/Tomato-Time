"use client";

import { useState } from "react";
import { PencilSimple } from "@phosphor-icons/react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ProfileEditForm } from "./profile-edit-form";

export function ProfileEditor({ user }: { user: { name: string; email: string; image: string | null; bio: string | null } }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.055] px-3 py-1.5 text-xs text-white/62 backdrop-blur-sm transition hover:bg-white/10 hover:text-white" aria-label="编辑个人资料">
        编辑资料
        <PencilSimple className="size-3.5" />
      </button>
      <DialogContent className="max-h-[88dvh] overflow-y-auto border-white/12 bg-background/95 p-2 sm:max-w-2xl" showCloseButton>
        <DialogTitle className="sr-only">编辑个人资料</DialogTitle>
        <ProfileEditForm user={user} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
