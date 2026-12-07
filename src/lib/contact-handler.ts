import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { CONTACT_LIMITS, validateContactPayload } from "./contact";
import { sendContactEmail } from "./email";

const recent = new Map<string, number>();
const attempts = new Map<string, { count: number; expires: number }>();
const inFlight = new Set<string>();

export function clearRecentSubmissionsForTesting() {
  recent.clear();
  attempts.clear();
  inFlight.clear();
}

function error(status: number, code: string, message: string) {
  return NextResponse.json({ ok: false, code, message }, { status });
}

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > CONTACT_LIMITS.maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks).toString("utf8");
  } finally {
    reader.releaseLock();
  }
}

export async function handleContactPost(request: Request) {
  if (Number(request.headers.get("content-length")) > CONTACT_LIMITS.maxBodyBytes) {
    return error(413, "PAYLOAD_TOO_LARGE", "Please shorten your message.");
  }
  let body: unknown;
  try {
    const text = await readBody(request);
    if (text === null) return error(413, "PAYLOAD_TOO_LARGE", "Please shorten your message.");
    body = JSON.parse(text);
  } catch {
    return error(400, "INVALID_BODY", "Could not read this inquiry.");
  }
  const result = validateContactPayload(body);
  if (!result.ok) return NextResponse.json({
    ok: false, code: "VALIDATION_ERROR", message: result.error, fieldErrors: result.fieldErrors,
  }, { status: 400 });

  const now = Date.now();
  for (const [key, expiry] of recent) if (expiry <= now) recent.delete(key);
  for (const [key, bucket] of attempts) if (bucket.expires <= now) attempts.delete(key);
  const { email, inquiryType, message } = result.data;
  const signature = createHash("sha256").update(JSON.stringify([
    email.toLowerCase(), inquiryType, message.replace(/\s+/g, " "),
  ])).digest("hex");
  if (inFlight.has(signature) || recent.has(signature)) {
    return error(409, "DUPLICATE_SUBMISSION", "You just submitted this inquiry. Please wait a minute before trying again.");
  }

  const address = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "local";
  const key = createHash("sha256").update(address).digest("hex");
  const bucket = attempts.get(key) ?? { count: 0, expires: now + 600_000 };
  if (bucket.count >= 5 || inFlight.size >= 20 || (!attempts.has(key) && attempts.size >= 1000)) {
    return error(429, "RATE_LIMIT", "Too many inquiries. Please try again in ten minutes or email me directly.");
  }
  bucket.count++;
  attempts.set(key, bucket);
  inFlight.add(signature);
  try {
    const delivery = await sendContactEmail(result.data, new Date(now).toISOString());
    if (delivery === "unavailable") return error(503, "EMAIL_UNAVAILABLE", "The contact form is currently unavailable. You can reach me directly by email.");
    if (delivery !== "accepted") return error(502, "EMAIL_PROVIDER_ERROR", "Email acceptance could not be confirmed. Your message is still here. Please try again or email me directly.");
    recent.set(signature, Date.now() + 60_000);
    return NextResponse.json({ ok: true, code: "SENT", message: "Thank you. The mail server accepted your inquiry for delivery." });
  } finally {
    inFlight.delete(signature);
  }
}
