import "server-only";
import {
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "./contact-validation";

const HUBFORM_ENDPOINT = "https://hub-form.vercel.app/api/f/347KmcGpu1AO";
const FIELDS: ContactField[] = ["name", "email", "message"];

export type DeliveryResult =
  | { ok: true }
  | { ok: false; status: number; error?: string; errors?: ContactErrors };

/** Checks and forwards a message. */
export async function deliverContact(input: ContactValues): Promise<DeliveryResult> {
  const values = {
    name: input.name.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
  };
  const errors = validateContact(values);
  if (Object.keys(errors).length > 0) return { ok: false, status: 422, errors };

  const key = process.env.HUB_KEY;
  if (!key) {
    console.error("deliverContact: HUB_KEY is not set");
    return {
      ok: false,
      status: 503,
      error: "The contact form isn't available right now. Please email us instead.",
    };
  }

  try {
    const res = await fetch(HUBFORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(values),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const data: { ok?: boolean; error?: string; field?: string } = await res
      .json()
      .catch(() => ({}));
    if (res.ok && data.ok) return { ok: true };

    const error = data.error ?? "We couldn't send your message. Please try again.";
    const field = FIELDS.find((f) => f === data.field);
    return field
      ? { ok: false, status: 422, errors: { [field]: error } }
      : { ok: false, status: 502, error };
  } catch (err) {
    console.error("deliverContact: request failed", err instanceof Error ? err.name : "unknown");
    return {
      ok: false,
      status: 502,
      error: "We couldn't deliver your message. Please try again in a minute.",
    };
  }
}
