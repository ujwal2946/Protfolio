export const INQUIRY_TYPES = [
  "Job or internship opportunity",
  "Project collaboration",
  "General inquiry",
] as const;

export type InquiryType = (typeof INQUIRY_TYPES)[number];

export interface ContactSubmissionInput {
  name: string;
  email: string;
  inquiryType: InquiryType;
  message: string;
  extraCopy?: boolean; // Honeypot checkbox (must stay unchecked)
}

export interface ValidatedContactPayload {
  name: string;
  email: string;
  inquiryType: InquiryType;
  message: string;
}

export const CONTACT_LIMITS = {
  maxBodyBytes: 16_384,
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  messageMin: 10,
  messageMax: 3000,
} as const;

const HEADER_INJECTION_PATTERN = /[\r\n\0]/;
const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function hasHeaderInjection(value: string): boolean {
  return HEADER_INJECTION_PATTERN.test(value);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > CONTACT_LIMITS.emailMax) return false;
  if (hasHeaderInjection(email)) return false;
  return EMAIL_PATTERN.test(email);
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export type ValidationResult =
  | { ok: true; data: ValidatedContactPayload }
  | { ok: false; error: string; fieldErrors: Partial<Record<keyof ContactSubmissionInput, string>> };

export function validateContactPayload(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      error: "Invalid request payload.",
      fieldErrors: {},
    };
  }

  const record = raw as Record<string, unknown>;
  const fieldErrors: Partial<Record<keyof ContactSubmissionInput, string>> = {};

  // Older clients sent a text trap named website.
  const legacyTrapFilled = typeof record.website === "string" && record.website.trim().length > 0;
  if (legacyTrapFilled || (record.extraCopy !== undefined && record.extraCopy !== false)) {
    return {
      ok: false,
      error: "Submission rejected.",
      fieldErrors: {},
    };
  }

  const nameRaw = typeof record.name === "string" ? record.name.trim() : "";
  const emailRaw = typeof record.email === "string" ? record.email.trim() : "";
  const inquiryTypeRaw = typeof record.inquiryType === "string" ? record.inquiryType.trim() : "";
  const messageRaw = typeof record.message === "string" ? record.message.trim() : "";

  if (!nameRaw) {
    fieldErrors.name = "Please enter your name.";
  } else if (hasHeaderInjection(nameRaw)) {
    fieldErrors.name = "Name contains invalid control characters.";
  } else if (nameRaw.length < CONTACT_LIMITS.nameMin || nameRaw.length > CONTACT_LIMITS.nameMax) {
    fieldErrors.name = `Name must be between ${CONTACT_LIMITS.nameMin} and ${CONTACT_LIMITS.nameMax} characters.`;
  }

  if (!emailRaw) {
    fieldErrors.email = "Please enter your email address.";
  } else if (!isValidEmail(emailRaw)) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (!INQUIRY_TYPES.includes(inquiryTypeRaw as InquiryType)) {
    fieldErrors.inquiryType = "Please select a valid inquiry type.";
  }

  if (!messageRaw) {
    fieldErrors.message = "Please enter your message.";
  } else if (messageRaw.includes("\0")) {
    fieldErrors.message = "Message contains invalid null characters.";
  } else if (
    messageRaw.length < CONTACT_LIMITS.messageMin ||
    messageRaw.length > CONTACT_LIMITS.messageMax
  ) {
    fieldErrors.message = `Message must be between ${CONTACT_LIMITS.messageMin} and ${CONTACT_LIMITS.messageMax} characters.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please fix the highlighted fields and try again.",
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: {
      name: nameRaw,
      email: emailRaw,
      inquiryType: inquiryTypeRaw as InquiryType,
      message: messageRaw,
    },
  };
}

export function formatContactNotificationEmail(
  payload: ValidatedContactPayload,
  submittedAtIso: string
): { subject: string; text: string; html: string } {
  const safeSubjectName = payload.name.replace(/[\r\n]+/g, " ").slice(0, 60);
  const subject = `[Portfolio Inquiry] ${payload.inquiryType} — ${safeSubjectName}`;

  const text = [
    "New portfolio contact inquiry",
    "==============================",
    `Visitor Name: ${payload.name}`,
    `Visitor Email: ${payload.email}`,
    `Inquiry Type: ${payload.inquiryType}`,
    `Submitted At: ${submittedAtIso}`,
    "",
    "Message:",
    payload.message,
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; line-height: 1.6; padding: 24px; background-color: #f8fafc;">
    <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
      <h2 style="margin: 0 0 16px; font-size: 18px; color: #0f172a;">New Portfolio Contact Inquiry</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr>
          <td style="padding: 8px 0; font-weight: 600; width: 140px; color: #475569;">Visitor Name</td>
          <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.name)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #475569;">Visitor Email</td>
          <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.email)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #475569;">Inquiry Type</td>
          <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.inquiryType)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #475569;">Submitted At</td>
          <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(submittedAtIso)}</td>
        </tr>
      </table>
      <div style="padding: 16px; background: #f1f5f9; border-radius: 8px; white-space: pre-wrap; color: #0f172a;">${escapeHtml(payload.message)}</div>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}
