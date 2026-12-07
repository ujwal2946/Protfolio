import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearRecentSubmissionsForTesting,
  handleContactPost,
} from "@/lib/contact-handler";
import {
  formatContactNotificationEmail,
  validateContactPayload,
} from "@/lib/contact";
const smtp = vi.hoisted(() => ({ createTransport: vi.fn(), sendMail: vi.fn() }));
vi.mock("nodemailer", () => ({ default: { createTransport: smtp.createTransport } }));

describe("validateContactPayload", () => {
  it("accepts a valid payload", () => {
    const result = validateContactPayload({
      name: "Alex Rivera",
      email: "alex@example.com",
      inquiryType: "Job or internship opportunity",
      message: "Hi Ujwal, we would like to discuss an AI/ML internship role.",
      website: "",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.name).toBe("Alex Rivera");
      expect(result.data.email).toBe("alex@example.com");
      expect(result.data.inquiryType).toBe("Job or internship opportunity");
    }
  });

  it("rejects malformed email addresses and header injection", () => {
    const malformed = validateContactPayload({
      name: "Alex",
      email: "not-an-email",
      inquiryType: "General inquiry",
      message: "Hello there, this is a valid message body.",
    });
    expect(malformed.ok).toBe(false);

    const injectedEmail = validateContactPayload({
      name: "Alex",
      email: "alex@example.com\r\nBcc: attacker@evil.com",
      inquiryType: "General inquiry",
      message: "Hello there, this is a valid message body.",
    });
    expect(injectedEmail.ok).toBe(false);

    const injectedName = validateContactPayload({
      name: "Alex\nSubject: Hijacked",
      email: "alex@example.com",
      inquiryType: "General inquiry",
      message: "Hello there, this is a valid message body.",
    });
    expect(injectedName.ok).toBe(false);
  });

  it("rejects honeypot submissions and invalid inquiry types", () => {
    const honeypot = validateContactPayload({
      name: "Bot",
      email: "bot@example.com",
      inquiryType: "General inquiry",
      message: "Automated spam message with sufficient length.",
      website: "https://spam.example",
    });
    expect(honeypot.ok).toBe(false);

    const invalidType = validateContactPayload({
      name: "Alex",
      email: "alex@example.com",
      inquiryType: "Spam type",
      message: "Valid length message body here.",
    });
    expect(invalidType.ok).toBe(false);
  });
});

describe("formatContactNotificationEmail", () => {
  it("escapes HTML and includes timestamp and visitor details", () => {
    const formatted = formatContactNotificationEmail(
      {
        name: "Alex <script>alert(1)</script>",
        email: "alex@example.com",
        inquiryType: "Project collaboration",
        message: 'Let us build something & test "escaping".',
      },
      "2026-11-28T16:40:00.000Z"
    );

    expect(formatted.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(formatted.html).not.toContain("<script>");
    expect(formatted.html).toContain("2026-11-28T16:40:00.000Z");
    expect(formatted.text).toContain("Visitor Name: Alex <script>alert(1)</script>");
    expect(formatted.text).toContain("Visitor Email: alex@example.com");
    expect(formatted.text).toContain("Inquiry Type: Project collaboration");
    expect(formatted.text).toContain("Submitted At: 2026-11-28T16:40:00.000Z");
  });
});


describe("contact SMTP route", () => {
  const to = "owner@example.com";
  const payload = { name: "Alex", email: "alex@example.com", inquiryType: "General inquiry", message: "I'd like to discuss a project." };
  function post(body = payload) {
    return handleContactPost(new Request("http://localhost/api/contact", { method: "POST", body: JSON.stringify(body) }));
  }
  beforeEach(() => {
    clearRecentSubmissionsForTesting();
    vi.resetAllMocks();
    const env = { SMTP_HOST: "smtp.example.com", SMTP_PORT: "465", SMTP_SECURE: "true",
      SMTP_USER: to, SMTP_PASS: "test-only", CONTACT_FROM: to, CONTACT_TO: to };
    for (const [key,value] of Object.entries(env)) vi.stubEnv(key,value);
    smtp.createTransport.mockReturnValue({ sendMail: smtp.sendMail });
    smtp.sendMail.mockResolvedValue({ accepted: [to] });
  });
  afterEach(() => vi.unstubAllEnvs());

  it("returns unavailable for missing credentials, without opening a connection", async () => {
    vi.stubEnv("SMTP_PASS","");
    expect((await post()).status).toBe(503);
    expect(smtp.createTransport).not.toHaveBeenCalled();
  });
  it("sends only to the configured address and sets Reply-To after validation", async () => {
    expect((await post()).status).toBe(200);
    expect(smtp.createTransport).toHaveBeenCalledWith(expect.objectContaining({ port: 465, secure: true, tls: expect.objectContaining({ rejectUnauthorized: true }) }));
    expect(smtp.sendMail).toHaveBeenCalledWith(expect.objectContaining({ from: to, to, replyTo: payload.email, text: expect.stringContaining(payload.message) }));
  });
  it("requires a STARTTLS upgrade on port 587", async () => {
    vi.stubEnv("SMTP_PORT","587"); vi.stubEnv("SMTP_SECURE","false");
    expect((await post()).status).toBe(200);
    expect(smtp.createTransport).toHaveBeenCalledWith(expect.objectContaining({ port: 587, secure: false, requireTLS: true }));
  });
  it("rejects an incompatible TLS mode", async () => {
    vi.stubEnv("SMTP_SECURE","false");
    expect((await post()).status).toBe(503);
    expect(smtp.sendMail).not.toHaveBeenCalled();
  });
  it("returns an error when SMTP rejects the recipient", async () => {
    smtp.sendMail.mockResolvedValue({ accepted: [], rejected: [to] });
    expect((await post()).status).toBe(502);
  });
  it("returns an error for a mocked SMTP timeout and permits a retry", async () => {
    smtp.sendMail.mockRejectedValueOnce(Object.assign(new Error("Timeout"), { code: "ETIMEDOUT" }));
    expect((await post()).status).toBe(502);
    expect((await post()).status).toBe(200);
  });
  it("waits for SMTP and blocks simultaneous and recently accepted duplicates", async () => {
    let release!: (result: { accepted: string[] }) => void;
    smtp.sendMail.mockImplementationOnce(() => new Promise(resolve => { release = resolve; }));
    const first = post();
    await vi.waitFor(() => expect(smtp.sendMail).toHaveBeenCalledTimes(1));
    expect((await post()).status).toBe(409);
    release({ accepted: [to] });
    expect((await first).status).toBe(200);
    expect((await post()).status).toBe(409);
    expect(smtp.sendMail).toHaveBeenCalledTimes(1);
  });
  it("limits repeated different messages per instance", async () => {
    for (let i=0; i<5; i++) expect((await post({ ...payload, message: payload.message+i })).status).toBe(200);
    expect((await post()).status).toBe(429);
    expect(smtp.sendMail).toHaveBeenCalledTimes(5);
  });
  it("rejects invalid input and oversized bodies without sending", async () => {
    expect((await post({ ...payload, email: "invalid" })).status).toBe(400);
    expect((await post({ ...payload, message: "a".repeat(20_000) })).status).toBe(413);
    expect(smtp.sendMail).not.toHaveBeenCalled();
  });

  it("blocks a checked honeypot before SMTP and accepts an unchecked one", async () => {
    const request = (extraCopy: boolean) => new Request("http://localhost/api/contact", {
      method: "POST", body: JSON.stringify({ ...payload, extraCopy }),
    });
    expect((await handleContactPost(request(true))).status).toBe(400);
    expect(smtp.sendMail).not.toHaveBeenCalled();
    expect((await handleContactPost(request(false))).status).toBe(200);
    expect(smtp.sendMail).toHaveBeenCalledTimes(1);
  });
});
