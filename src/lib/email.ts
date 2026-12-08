import { after } from "next/server";
import nodemailer from "nodemailer";

type PasswordResetEmail = {
  recipient: string;
  userName: string;
  resetUrl: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
    };
    return entities[character];
  });
}

async function sendPasswordResetEmail({ recipient, userName, resetUrl }: PasswordResetEmail) {
  const smtpUser = process.env.QQ_SMTP_USER;
  const smtpAuthCode = process.env.QQ_SMTP_AUTH_CODE;

  if (!smtpUser || !smtpAuthCode) {
    throw new Error("Password reset email is not configured");
  }

  const safeName = escapeHtml(userName || "同学");
  const safeUrl = escapeHtml(resetUrl);
  const transporter = nodemailer.createTransport({
    host: "smtp.qq.com",
    port: 465,
    secure: true,
    auth: {
      user: smtpUser,
      pass: smtpAuthCode,
    },
  });

  await transporter.sendMail({
    from: `"Tomato Time" <${smtpUser}>`,
    to: recipient,
    subject: "重置你的 Tomato Time 密码",
    text: `你好，${userName || "同学"}。请在 1 小时内打开以下链接重置密码：${resetUrl}\n\n如果不是你本人发起的请求，请忽略此邮件。`,
    html: `
        <div style="margin:0 auto;max-width:560px;padding:32px 24px;font-family:Arial,'PingFang SC','Microsoft YaHei',sans-serif;color:#292524">
          <h1 style="margin:0 0 16px;font-size:24px">重置 Tomato Time 密码</h1>
          <p style="margin:0 0 12px;line-height:1.7">你好，${safeName}。</p>
          <p style="margin:0 0 24px;line-height:1.7;color:#57534e">我们收到了你的密码重置请求。按钮将在 1 小时后失效。</p>
          <a href="${safeUrl}" style="display:inline-block;border-radius:12px;background:#ef4444;padding:12px 22px;color:#fff;text-decoration:none;font-weight:600">设置新密码</a>
          <p style="margin:28px 0 0;font-size:13px;line-height:1.7;color:#78716c">如果不是你本人发起的请求，请忽略此邮件，你的密码不会发生变化。</p>
        </div>
      `,
  });
}

export function queuePasswordResetEmail(message: PasswordResetEmail) {
  if (!process.env.QQ_SMTP_USER || !process.env.QQ_SMTP_AUTH_CODE) {
    throw new Error("Password reset email is not configured");
  }

  after(async () => {
    try {
      await sendPasswordResetEmail(message);
    } catch (error) {
      console.error("Failed to send password reset email", error);
    }
  });
}
