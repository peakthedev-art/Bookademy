import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { requireEnv } from "@/server/env";
import type { ResetEmail } from "@/server/password/passwordReset";

const globalForMail = globalThis as typeof globalThis & { bookademyMailer?: Transporter };

function getTransporter(): Transporter {
  if (!globalForMail.bookademyMailer) {
    const port = Number(requireEnv("SMTP_PORT"));
    globalForMail.bookademyMailer = nodemailer.createTransport({
      host: requireEnv("SMTP_HOST"),
      port,
      secure: port === 465,
      auth: { user: requireEnv("SMTP_USER"), pass: requireEnv("SMTP_PASSWORD") },
    });
  }
  return globalForMail.bookademyMailer;
}

export async function sendPasswordResetEmail(email: ResetEmail): Promise<void> {
  const text = [
    "Bonjour,",
    "",
    "Une réinitialisation du mot de passe de votre compte Bookademy a été demandée.",
    "Pour choisir un nouveau mot de passe, ouvrez ce lien (valable 5 minutes, utilisable une seule fois) :",
    "",
    email.link,
    "",
    "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message : votre mot de passe ne change pas.",
  ].join("\n");

  await getTransporter().sendMail({
    from: `"Bookademy" <${requireEnv("MAIL_FROM")}>`,
    to: email.to,
    subject: "Bookademy : réinitialisation de votre mot de passe",
    text,
  });
}
