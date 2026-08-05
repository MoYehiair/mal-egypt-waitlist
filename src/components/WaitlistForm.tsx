"use client";

import { useState, type FormEvent } from "react";
import { REFERRAL_SOURCES } from "@/lib/types";

type FieldErrors = Record<string, string>;

const REFERRAL_LABELS: Record<(typeof REFERRAL_SOURCES)[number], string> = {
  search: "Search engine",
  social: "Social media",
  friend: "Friend or family",
  ads: "Ad or campaign",
  other: "Other",
};

export function WaitlistForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [referralSource, setReferralSource] = useState("");
  const [fields, setFields] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setFields({});
    setFormError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          referral_source: referralSource || undefined,
          market: "egypt",
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        message?: string;
        fields?: FieldErrors;
      };

      if (!response.ok) {
        setFields(payload.fields ?? {});
        setFormError(payload.error ?? "Something went wrong. Please try again.");
        return;
      }

      setSuccess(payload.message ?? "You are on the waitlist.");
      setFullName("");
      setEmail("");
      setPhone("");
      setReferralSource("");
    } catch {
      setFormError(
        "Network error — we could not reach the server. Check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  if (success) {
    return (
      <div className="form-success" role="status" aria-live="polite">
        <p className="form-success-title">You&apos;re in</p>
        <p className="form-success-body">{success}</p>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setSuccess(null)}
        >
          Add another signup
        </button>
      </div>
    );
  }

  return (
    <form className="waitlist-form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="full_name">Full name</label>
        <input
          id="full_name"
          name="full_name"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Nour Hassan"
          required
          aria-invalid={Boolean(fields.full_name)}
          aria-describedby={fields.full_name ? "full_name_error" : undefined}
        />
        {fields.full_name ? (
          <p id="full_name_error" className="field-error">
            {fields.full_name}
          </p>
        ) : null}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            aria-invalid={Boolean(fields.email)}
            aria-describedby={fields.email ? "email_error" : "contact_hint"}
          />
          {fields.email ? (
            <p id="email_error" className="field-error">
              {fields.email}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+20 1X XXX XXXX"
            aria-invalid={Boolean(fields.phone)}
            aria-describedby={fields.phone ? "phone_error" : "contact_hint"}
          />
          {fields.phone ? (
            <p id="phone_error" className="field-error">
              {fields.phone}
            </p>
          ) : null}
        </div>
      </div>

      <p id="contact_hint" className="field-hint">
        Email or phone is required — one is enough.
      </p>

      <div className="field">
        <label htmlFor="referral_source">How did you hear about Mal?</label>
        <select
          id="referral_source"
          name="referral_source"
          value={referralSource}
          onChange={(e) => setReferralSource(e.target.value)}
          required
          aria-invalid={Boolean(fields.referral_source)}
          aria-describedby={
            fields.referral_source ? "referral_error" : undefined
          }
        >
          <option value="" disabled>
            Select a source
          </option>
          {REFERRAL_SOURCES.map((source) => (
            <option key={source} value={source}>
              {REFERRAL_LABELS[source]}
            </option>
          ))}
        </select>
        {fields.referral_source ? (
          <p id="referral_error" className="field-error">
            {fields.referral_source}
          </p>
        ) : null}
      </div>

      <input type="hidden" name="market" value="egypt" />

      {formError ? (
        <p className="form-error" role="alert">
          {formError}
        </p>
      ) : null}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Joining…" : "Join the Egypt waitlist"}
      </button>
    </form>
  );
}
