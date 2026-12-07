"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Github,
  Linkedin,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import {
  CONTACT_LIMITS,
  INQUIRY_TYPES,
  validateContactPayload,
  type ContactSubmissionInput,
} from "@/lib/contact";

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; message: string }
  | { status: "error"; message: string; unavailable?: boolean };

export function ContactSection() {
  const [messageLength, setMessageLength] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactSubmissionInput, string>>
  >({});
  const [submitState, setSubmitState] = useState<SubmitState>({
    status: "idle",
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitState.status === "submitting") return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const extraCopy = fields.has("extraCopy");
    const validation = validateContactPayload({
      name: fields.get("name"),
      email: fields.get("email"),
      inquiryType: fields.get("inquiryType"),
      message: fields.get("message"),
      extraCopy,
    });

    if (!validation.ok) {
      setFieldErrors(validation.fieldErrors);
      setSubmitState({
        status: "error",
        message: validation.error,
      });
      const firstInvalidField = Object.keys(validation.fieldErrors)[0];
      const field = firstInvalidField
        ? event.currentTarget.elements.namedItem(firstInvalidField)
        : null;
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    setFieldErrors({});
    setSubmitState({ status: "submitting" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...validation.data, extraCopy }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        code?: string;
        message?: string;
        fieldErrors?: Partial<Record<keyof ContactSubmissionInput, string>>;
      } | null;

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setSubmitState({
          status: "error",
          unavailable: true,
          message:
            data?.message ??
            "Could not send your inquiry right now. Your message has been preserved—please try again or email directly.",
        });
        return;
      }

      setSubmitState({
        status: "success",
        message:
          data.message ??
          "Your inquiry has been submitted and accepted by the email provider for delivery.",
      });
      form.reset();
      setMessageLength(0);
      setFieldErrors({});
    } catch {
      setSubmitState({
        status: "error",
        unavailable: true,
        message:
          "Network error while sending your message. Your message has been preserved—please try again or email directly.",
      });
    }
  };

  const isSubmitting = submitState.status === "submitting";

  return (
    <section id="contact" aria-labelledby="contact-heading" className="section-shell bg-surface/45">
      <div className="site-container">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-5">
            <p className="section-kicker">Contact</p>
            <h2 id="contact-heading" className="section-heading">Let&apos;s build<br />something useful.</h2>
            <p className="section-copy mt-5">
              Open to internships, entry-level AI/ML and software engineering
              opportunities, and technical project collaborations.
            </p>

            <div className="mt-9 border-t border-line pt-7">
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted">Drop me a line</p>
              <a href={`mailto:${PORTFOLIO_CONFIG.email}`} className="mt-2 flex min-h-11 items-center gap-3 text-sm font-medium text-ink transition-colors hover:text-accent sm:text-base">
                <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="break-all">{PORTFOLIO_CONFIG.email}</span>
              </a>
              <div className="mt-5 flex flex-wrap gap-x-7 gap-y-2">
                <a href={PORTFOLIO_CONFIG.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile (opens in a new tab)" className="text-link gap-2 text-sm">
                  <Github className="h-4 w-4" aria-hidden="true" />GitHub
                </a>
                <a href={PORTFOLIO_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile (opens in a new tab)" className="text-link gap-2 text-sm">
                  <Linkedin className="h-4 w-4" aria-hidden="true" />LinkedIn
                </a>
              </div>
            </div>
          </div>

          <form method="post" action="/api/contact"
            onSubmit={handleSubmit}
            noValidate
            aria-describedby="contact-form-status"
            aria-busy={isSubmitting}
            className="panel relative min-w-0 p-6 sm:p-8 lg:col-span-7"
          >
            <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold text-ink">Send a message</h3>
              <p className="text-xs text-muted">All fields are required.</p>
            </div>

            <div hidden inert>
              <label><input name="extraCopy" type="checkbox" tabIndex={-1} autoComplete="off" />Send an extra copy</label>
            </div>

            <fieldset disabled={isSubmitting} className="min-w-0">
              <legend className="sr-only">Your contact details and inquiry</legend>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="contact-name" className="block text-sm font-medium text-ink">Name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    minLength={CONTACT_LIMITS.nameMin}
                    maxLength={CONTACT_LIMITS.nameMax}
                    autoComplete="name"
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
                    placeholder="Your full name"
                    className="form-input mt-2"
                  />
                  {fieldErrors.name && <p id="contact-name-error" className="mt-2 text-xs leading-5 text-rose-300">{fieldErrors.name}</p>}
                </div>
                <div className="min-w-0">
                  <label htmlFor="contact-email" className="block text-sm font-medium text-ink">Email</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={CONTACT_LIMITS.emailMax}
                    autoComplete="email"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
                    placeholder="you@example.com"
                    className="form-input mt-2"
                  />
                  {fieldErrors.email && <p id="contact-email-error" className="mt-2 text-xs leading-5 text-rose-300">{fieldErrors.email}</p>}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="contact-inquiry-type" className="block text-sm font-medium text-ink">Inquiry Type</label>
                <select
                  id="contact-inquiry-type"
                  name="inquiryType"
                  required
                  defaultValue={INQUIRY_TYPES[0]}
                  aria-invalid={Boolean(fieldErrors.inquiryType)}
                  aria-describedby={fieldErrors.inquiryType ? "contact-inquiry-error" : undefined}
                  className="form-input mt-2"
                >
                  {INQUIRY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
                {fieldErrors.inquiryType && <p id="contact-inquiry-error" className="mt-2 text-xs leading-5 text-rose-300">{fieldErrors.inquiryType}</p>}
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="contact-message" className="block text-sm font-medium text-ink">Message</label>
                  <span aria-hidden="true" className="font-mono text-[11px] text-muted">{messageLength}/{CONTACT_LIMITS.messageMax}</span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  minLength={CONTACT_LIMITS.messageMin}
                  maxLength={CONTACT_LIMITS.messageMax}
                  onChange={(event) => setMessageLength(event.target.value.length)}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? "contact-message-error contact-message-hint" : "contact-message-hint"}
                  placeholder="Tell me about the opportunity, project, or idea you have in mind..."
                  className="form-input mt-2 min-h-36 resize-y"
                />
                <span id="contact-message-hint" className="sr-only">Between {CONTACT_LIMITS.messageMin} and {CONTACT_LIMITS.messageMax} characters.</span>
                {fieldErrors.message && <p id="contact-message-error" className="mt-2 text-xs leading-5 text-rose-300">{fieldErrors.message}</p>}
              </div>
            </fieldset>

            <div id="contact-form-status" role="status" aria-live="polite" aria-atomic="true" className="mt-5">
              {isSubmitting && <p className="text-sm text-muted">Sending your message...</p>}
              {submitState.status === "success" && (
                <div className="flex items-start gap-3 rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm leading-6 text-accent">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{submitState.message}</span>
                </div>
              )}
              {submitState.status === "error" && (
                <div role="alert" className="flex items-start gap-3 rounded-lg border border-rose-400/30 bg-rose-400/5 px-4 py-3 text-sm leading-6 text-rose-200">
                  <AlertCircle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p>{submitState.message}</p>
                    {submitState.unavailable && (
                      <p className="mt-2">Direct email: <a href={`mailto:${PORTFOLIO_CONFIG.email}`} className="break-all font-medium text-ink underline underline-offset-4">{PORTFOLIO_CONFIG.email}</a></p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-56 text-xs leading-5 text-muted">Your email is only used to reply to your inquiry.</p>
              <button type="submit" disabled={isSubmitting} className="button button-primary shrink-0 disabled:cursor-not-allowed disabled:opacity-60">
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
