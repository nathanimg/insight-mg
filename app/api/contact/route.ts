import { SITE } from "@/lib/site";

export const runtime = "nodejs";

/**
 * POST /api/contact
 *
 * Request body (JSON):
 *   {
 *     name: string;        // required
 *     company: string;     // required
 *     email: string;       // required, must look like an email
 *     phone?: string;
 *     stage: string;       // required, one of STAGES
 *     category?: string;
 *     retailer?: string;
 *     services?: string[]; // subset of SERVICE_OPTIONS
 *     about: string;       // required
 *     website?: string;    // honeypot — must be empty
 *   }
 *
 * Responses:
 *   200 { ok: true }                                   sent (also returned for honeypot hits)
 *   400 { ok: false, error: string, fields?: {...} }   invalid body / validation errors per field
 *   500 { ok: false, error: "Form backend not configured" }
 *   502 { ok: false, error: string }                   Web3Forms rejected or was unreachable
 *
 * The Web3Forms access key only ever lives on the server (process.env).
 */

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

const STAGES = ["Not in Walmart yet", "Already a supplier", "Awarded, not shipping", "Just exploring"] as const;
const SERVICE_OPTIONS = ["Sales Management", "Deduction Recovery", "Data Analytics", "eCommerce", "Not sure yet"] as const;

const LIMITS = {
  name: 120,
  company: 160,
  email: 254,
  phone: 40,
  category: 160,
  retailer: 120,
  about: 4000,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Lead = {
  name: string;
  company: string;
  email: string;
  phone: string;
  stage: (typeof STAGES)[number];
  category: string;
  retailer: string;
  services: string[];
  about: string;
};

type FieldErrors = Partial<Record<keyof Lead, string>>;

function json(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Trim a string field; non-strings become "". Strips control characters that could break email headers. */
function str(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
}

function parseLead(body: Record<string, unknown>): { lead?: Lead; errors: FieldErrors } {
  const errors: FieldErrors = {};

  const name = str(body.name);
  const company = str(body.company);
  const email = str(body.email);
  const phone = str(body.phone);
  const stageRaw = str(body.stage);
  const category = str(body.category);
  const retailer = str(body.retailer);
  const about = str(body.about);

  const services = Array.isArray(body.services)
    ? Array.from(
        new Set(
          body.services
            .map(str)
            .filter((s): s is (typeof SERVICE_OPTIONS)[number] => (SERVICE_OPTIONS as readonly string[]).includes(s)),
        ),
      )
    : [];

  if (!name) errors.name = "Please enter your name.";
  else if (name.length > LIMITS.name) errors.name = `Please keep your name under ${LIMITS.name} characters.`;

  if (!company) errors.company = "Please enter your company name.";
  else if (company.length > LIMITS.company) errors.company = `Please keep the company name under ${LIMITS.company} characters.`;

  if (!email) errors.email = "Please enter your email address.";
  else if (email.length > LIMITS.email || !EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";

  if (phone.length > LIMITS.phone) errors.phone = `Please keep the phone number under ${LIMITS.phone} characters.`;

  const stage = (STAGES as readonly string[]).includes(stageRaw) ? (stageRaw as Lead["stage"]) : undefined;
  if (!stage) errors.stage = "Please choose the option that fits best.";

  if (category.length > LIMITS.category) errors.category = `Please keep this under ${LIMITS.category} characters.`;
  if (retailer.length > LIMITS.retailer) errors.retailer = `Please keep this under ${LIMITS.retailer} characters.`;

  if (!about) errors.about = "Please tell us about your product.";
  else if (about.length > LIMITS.about) errors.about = `Please keep this under ${LIMITS.about} characters.`;

  if (Object.keys(errors).length > 0 || !stage) return { errors };

  return { lead: { name, company, email, phone, stage, category, retailer, services, about }, errors };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid request body" }, 400);
  }
  if (!isRecord(body)) return json({ ok: false, error: "Invalid request body" }, 400);

  // Honeypot: real people never see this field. Pretend it worked so bots learn nothing.
  if (str(body.website) !== "") return json({ ok: true });

  const { lead, errors } = parseLead(body);
  if (!lead) return json({ ok: false, error: "Please check the highlighted fields.", fields: errors }, 400);

  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (!accessKey) {
    console.error(
      "[/api/contact] WEB3FORMS_ACCESS_KEY is not set. Add it to the server environment (see .env.example) — the Get Started form cannot send until it is.",
    );
    return json({ ok: false, error: "Form backend not configured" }, 500);
  }

  // Subject line lets IMG sort leads at a glance: company + "Where are you today?" answer.
  const subject = `New lead: ${lead.company} — ${lead.stage}`;

  const payload = {
    access_key: accessKey,
    subject,
    from_name: SITE.name,
    replyto: lead.email,
    // Readable fields, in the same order as the form.
    "Name": lead.name,
    "Company": lead.company,
    "Email": lead.email,
    "Phone": lead.phone || "—",
    "Where are you today?": lead.stage,
    "Product category": lead.category || "—",
    "Which retailer?": lead.retailer || "—",
    "Services interested in": lead.services.length > 0 ? lead.services.join(", ") : "—",
    "Tell us about your product": lead.about,
  };

  try {
    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as { success?: boolean; message?: string } | null;

    if (!res.ok || !data?.success) {
      console.error(`[/api/contact] Web3Forms rejected the submission (HTTP ${res.status}): ${data?.message ?? "no message"}`);
      return json({ ok: false, error: "Could not send your message" }, 502);
    }
  } catch (err) {
    console.error("[/api/contact] Could not reach Web3Forms:", err);
    return json({ ok: false, error: "Could not send your message" }, 502);
  }

  return json({ ok: true });
}
