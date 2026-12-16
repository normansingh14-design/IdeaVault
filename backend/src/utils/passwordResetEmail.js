import nodemailer from "nodemailer";

export async function sendPasswordResetEmail(email, otp) {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.MAIL_FROM?.trim() || user;

  if (!host || !Number.isInteger(port) || !user || !password || !from) {
    throw new Error("SMTP settings are incomplete");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465 || process.env.SMTP_SECURE === "true",
    auth: { user, pass: password },
  });

  await transporter.sendMail({
    from,
    to: email,
    subject: "Your IdeaVault password reset code",
    text: `Your IdeaVault verification code is ${otp}. It expires in 10 minutes. If you did not request a password reset, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#1b2140"><h1 style="font-size:22px">Reset your IdeaVault password</h1><p>Enter this verification code to choose a new password:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;color:#5145e8">${otp}</p><p>This code expires in 10 minutes. If you did not request a password reset, you can ignore this email.</p></div>`,
  });
}
