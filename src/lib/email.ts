import nodemailer from "nodemailer";
import { formatContactNotificationEmail, isValidEmail, type ValidatedContactPayload } from "./contact";

function readEmailConfig() {
  const env = process.env;
  const host = env.SMTP_HOST?.trim();
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS;
  const from = env.CONTACT_FROM?.trim() ?? "";
  const to = env.CONTACT_TO?.trim() ?? "";
  const port = Number(env.SMTP_PORT);
  const secure = env.SMTP_SECURE === "true";
  if (!host || !user || !pass || !isValidEmail(from) || !isValidEmail(to)
    || !Number.isInteger(port) || port < 1 || port > 65535 || port === 25
    || !["true", "false"].includes(env.SMTP_SECURE ?? "")
    || (port === 465 && !secure) || (port === 587 && secure)) return null;
  return { host, user, pass, port, secure, from, to };
}

export async function sendContactEmail(payload: ValidatedContactPayload, submittedAt: string) {
  const config = readEmailConfig();
  if (!config) return "unavailable";
  const { host, port, secure, user, pass, from, to } = config;
  try {
    const transport = nodemailer.createTransport({
      host, port, secure, requireTLS: !secure, auth: { user, pass },
      tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      connectionTimeout: 6000, dnsTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000,
      disableFileAccess: true, disableUrlAccess: true,
    });
    const result = await transport.sendMail({
      ...formatContactNotificationEmail(payload, submittedAt),
      from, to, replyTo: payload.email,
    });
    return result.accepted.some(address => String(address).toLowerCase() === to.toLowerCase())
      ? "accepted" : "failed";
  } catch {
    return "failed";
  }
}

