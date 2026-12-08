"use server";

// ============================================================
// Day 10 优化：统一 Server Action 错误处理
// 不再 throw，改为返回 ActionResult<T> 让调用方统一处理
// （原在 /settings 页下；设置页已并入主页，actions 保留供表单组件使用）
// ============================================================

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import type { ActionResult } from "@/types";

export async function changePassword(formData: FormData): Promise<ActionResult> {
  try {
    const currentPassword = formData.get("currentPassword") as string;
    const newPassword = formData.get("newPassword") as string;

    await auth.api.changePassword({
      headers: await headers(),
      body: { currentPassword, newPassword, revokeOtherSessions: true },
    });

    // 密码修改后登出当前会话
    await auth.api.signOut({ headers: await headers() });

    return { success: true };
  } catch (error) {
    console.error("[changePassword] 失败:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "修改密码失败，请稍后重试",
    };
  }
}
