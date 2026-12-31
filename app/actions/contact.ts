"use server";

import { deliverContact } from "@/lib/contact-delivery";
import type { ContactErrors } from "@/lib/contact-validation";

export interface ContactState {
  status: "idle" | "success" | "error";
  /** A message for the whole form — shown when the problem isn't tied to one field. */
  message?: string;
  errors?: ContactErrors;
}

export async function sendContact(
  _previous: ContactState,
  formData: FormData
): Promise<ContactState> {
  // Spam trap: real visitors never see this field, so anything in it is a bot.
  // Report success so the bot has nothing to retry against.
  if (formData.get("_gotcha")) return { status: "success" };

  const result = await deliverContact({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  });
  return result.ok
    ? { status: "success" }
    : { status: "error", message: result.error, errors: result.errors };
}
