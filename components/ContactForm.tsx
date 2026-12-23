"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { SITE, WEB3FORMS_ACCESS_KEY } from "@/lib/site";
import styles from "./ContactForm.module.css";

/** "Where are you today?" — single-select cards (client copy, final). */
const STAGES = [
  { value: "Not in Walmart yet", hint: "Looking to get our first purchase order" },
  { value: "Already a supplier", hint: "On shelf, want to grow or fix problems" },
  { value: "Awarded, not shipping", hint: "Won a slot, need help onboarding" },
  { value: "Just exploring", hint: "Want to understand what's involved" },
] as const;

/** "Which services are you interested in?" — multi-select chips (client copy, final). */
const SERVICE_OPTIONS = ["Sales Management", "Deduction Recovery", "Data Analytics", "eCommerce", "Not sure yet"] as const;

type Values = {
  name: string;
  company: string;
  email: string;
  phone: string;
  stage: string;
  category: string;
  retailer: string;
  services: string[];
  about: string;
  /** Honeypot — real people never see or fill this. */
  website: string;
};

type Field = keyof Values;
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "sending" | "error" | "success";

const EMPTY: Values = {
  name: "",
  company: "",
  email: "",
  phone: "",
  stage: "",
  category: "",
  retailer: "",
  services: [],
  about: "",
  website: "",
};

/** Order used to focus the first invalid field. */
const FIELD_ORDER: Field[] = ["name", "company", "email", "phone", "stage", "category", "retailer", "services", "about"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

/** The email Web3Forms sends: readable field names, in the same order as the form. */
function toPayload(v: Values) {
  const company = v.company.trim();
  return {
    access_key: WEB3FORMS_ACCESS_KEY,
    // Subject line lets IMG sort leads at a glance: company + "Where are you today?" answer.
    subject: `New lead: ${company} — ${v.stage}`,
    from_name: SITE.name,
    replyto: v.email.trim(),
    "Name": v.name.trim(),
    "Company": company,
    "Email": v.email.trim(),
    "Phone": v.phone.trim() || "—",
    "Where are you today?": v.stage,
    "Product category": v.category.trim() || "—",
    "Which retailer?": v.retailer.trim() || "—",
    "Services interested in": v.services.length > 0 ? v.services.join(", ") : "—",
    "Tell us about your product": v.about.trim(),
  };
}

function validate(v: Values): Errors {
  const errors: Errors = {};
  if (!v.name.trim()) errors.name = "Please enter your name.";
  if (!v.company.trim()) errors.company = "Please enter your company name.";
  if (!v.email.trim()) errors.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = "Please enter a valid email address.";
  if (!v.stage) errors.stage = "Please choose the option that fits best.";
  if (!v.about.trim()) errors.about = "Please tell us about your product.";
  return errors;
}

export default function ContactForm() {
  const uid = useId();
  const id = (field: string) => `${uid}-${field}`;
  const errorId = (field: string) => `${uid}-${field}-error`;

  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  function setField<K extends Field>(field: K, value: Values[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clear the inline error as soon as the person edits that field.
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function onText(field: Field) {
    return (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setField(field, e.target.value);
  }

  function toggleService(service: string) {
    setField(
      "services",
      values.services.includes(service) ? values.services.filter((s) => s !== service) : [...values.services, service],
    );
  }

  function focusFirstInvalid(errs: Errors) {
    const first = FIELD_ORDER.find((f) => errs[f]);
    if (!first) return;
    const target = first === "stage" ? id("stage-0") : first === "services" ? id("service-0") : id(first);
    document.getElementById(target)?.focus();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setStatus("idle");
      focusFirstInvalid(errs);
      return;
    }

    // Honeypot: real people never see this field. Pretend it worked so bots learn nothing.
    if (values.website.trim() !== "") {
      setStatus("success");
      return;
    }

    setStatus("sending");
    try {
      // Posted straight from the browser: Web3Forms rejects server-side calls on
      // its free plan (403), so this must not be proxied through a route handler.
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(toPayload(values)),
      });
      const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
      setStatus(res.ok && data?.success ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" aria-live="polite" className={styles.success}>
        <p className={styles.successText}>Thanks — we&apos;ll be in touch within two business days.</p>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate aria-label="Get started">
      {/* Name / Company */}
      <div className={styles.pair}>
        <div>
          <label htmlFor={id("name")} className={`mono ${styles.label}`}>
            YOUR NAME *
          </label>
          <input
            id={id("name")}
            name="name"
            type="text"
            placeholder="Full name"
            autoComplete="name"
            required
            value={values.name}
            onChange={onText("name")}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? errorId("name") : undefined}
            className={`${styles.input} ${errors.name ? styles.inputInvalid : ""}`}
          />
          {errors.name ? (
            <p id={errorId("name")} className={styles.error}>
              {errors.name}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor={id("company")} className={`mono ${styles.label}`}>
            COMPANY *
          </label>
          <input
            id={id("company")}
            name="company"
            type="text"
            placeholder="Company name"
            autoComplete="organization"
            required
            value={values.company}
            onChange={onText("company")}
            aria-invalid={errors.company ? true : undefined}
            aria-describedby={errors.company ? errorId("company") : undefined}
            className={`${styles.input} ${errors.company ? styles.inputInvalid : ""}`}
          />
          {errors.company ? (
            <p id={errorId("company")} className={styles.error}>
              {errors.company}
            </p>
          ) : null}
        </div>
      </div>

      {/* Email / Phone */}
      <div className={styles.pair}>
        <div>
          <label htmlFor={id("email")} className={`mono ${styles.label}`}>
            EMAIL *
          </label>
          <input
            id={id("email")}
            name="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            inputMode="email"
            required
            value={values.email}
            onChange={onText("email")}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? errorId("email") : undefined}
            className={`${styles.input} ${errors.email ? styles.inputInvalid : ""}`}
          />
          {errors.email ? (
            <p id={errorId("email")} className={styles.error}>
              {errors.email}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor={id("phone")} className={`mono ${styles.label}`}>
            PHONE
          </label>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            placeholder="Optional"
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={onText("phone")}
            className={styles.input}
          />
        </div>
      </div>

      {/* Where are you today? — single-select cards */}
      <fieldset className={styles.group} aria-describedby={errors.stage ? errorId("stage") : undefined}>
        <legend className={`mono ${styles.label} ${styles.groupLabel}`}>WHERE ARE YOU TODAY? *</legend>
        <div className={styles.cards}>
          {STAGES.map((s, i) => {
            const selected = values.stage === s.value;
            return (
              <label key={s.value} htmlFor={id(`stage-${i}`)} className={`${styles.card} ${selected ? styles.selected : ""}`}>
                <input
                  id={id(`stage-${i}`)}
                  type="radio"
                  name="stage"
                  value={s.value}
                  checked={selected}
                  onChange={() => setField("stage", s.value)}
                  className={styles.hiddenInput}
                />
                <span className={styles.cardTitle}>{s.value}</span>
                <span className={styles.cardHint}>{s.hint}</span>
              </label>
            );
          })}
        </div>
        {errors.stage ? (
          <p id={errorId("stage")} className={styles.error}>
            {errors.stage}
          </p>
        ) : null}
      </fieldset>

      {/* Product category / Which retailer? */}
      <div className={styles.pair}>
        <div>
          <label htmlFor={id("category")} className={`mono ${styles.label}`}>
            PRODUCT CATEGORY
          </label>
          <input
            id={id("category")}
            name="category"
            type="text"
            placeholder="e.g. personal care, pet, seasonal"
            autoComplete="off"
            value={values.category}
            onChange={onText("category")}
            className={styles.input}
          />
        </div>
        <div>
          <label htmlFor={id("retailer")} className={`mono ${styles.label}`}>
            WHICH RETAILER?
          </label>
          <input
            id={id("retailer")}
            name="retailer"
            type="text"
            placeholder="Walmart, Sam's Club, or both"
            autoComplete="off"
            value={values.retailer}
            onChange={onText("retailer")}
            className={styles.input}
          />
        </div>
      </div>

      {/* Services — multi-select chips */}
      <fieldset className={styles.group}>
        <legend className={`mono ${styles.label} ${styles.groupLabel}`}>WHICH SERVICES ARE YOU INTERESTED IN?</legend>
        <div className={styles.chips}>
          {SERVICE_OPTIONS.map((service, i) => {
            const selected = values.services.includes(service);
            return (
              <label
                key={service}
                htmlFor={id(`service-${i}`)}
                className={`${styles.chip} ${selected ? styles.selected : ""}`}
              >
                <input
                  id={id(`service-${i}`)}
                  type="checkbox"
                  name="services"
                  value={service}
                  checked={selected}
                  onChange={() => toggleService(service)}
                  className={styles.hiddenInput}
                />
                {service}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Tell us about your product */}
      <div>
        <label htmlFor={id("about")} className={`mono ${styles.label}`}>
          TELL US ABOUT YOUR PRODUCT *
        </label>
        <textarea
          id={id("about")}
          name="about"
          rows={5}
          placeholder="What is it, what does it retail for, and where is it sold today?"
          required
          value={values.about}
          onChange={onText("about")}
          aria-invalid={errors.about ? true : undefined}
          aria-describedby={errors.about ? errorId("about") : undefined}
          className={`${styles.input} ${styles.textarea} ${errors.about ? styles.inputInvalid : ""}`}
        />
        {errors.about ? (
          <p id={errorId("about")} className={styles.error}>
            {errors.about}
          </p>
        ) : null}
      </div>

      {/* Honeypot: hidden from people, tempting for bots. */}
      <div className="srOnly" aria-hidden="true">
        <label htmlFor={id("website")}>Website</label>
        <input
          id={id("website")}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={onText("website")}
        />
      </div>

      {/* Submit */}
      <div className={styles.submitRow}>
        <button type="submit" className={`btn btnBlue ${styles.submit}`} disabled={sending} aria-busy={sending}>
          {sending ? "Sending…" : "Send enquiry →"}
        </button>
        <div className={styles.note}>Submissions go to {SITE.email}. We reply within two business days.</div>
      </div>

      {status === "error" ? (
        <p role="alert" className={styles.fail}>
          Something went wrong — email us at <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      ) : null}
    </form>
  );
}
