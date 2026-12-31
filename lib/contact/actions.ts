"use server";

import { getIpHash } from "@/lib/comments/ip";
import { contactFormContent } from "@/lib/contact-form-content";
import { releaseContactSlot, reserveContactSlot } from "@/lib/contact/repository";
import { contactSchema } from "@/lib/contact/validation";
import { isDatabaseConfigured } from "@/lib/db/client";
import { tryQuery } from "@/lib/db/try-query";
import { sendContactEmail } from "@/lib/email/send-contact";

export type ContactState = {
  ok: boolean;
  message: string;
  /** Campo ao qual a mensagem de erro se refere, quando há um. */
  field?: "option" | "message" | "email" | "name";
};

const sent: ContactState = { ok: true, message: contactFormContent.sent };
const failed: ContactState = { ok: false, message: contactFormContent.failed };

export async function sendContactMessage(
  _prevState: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    option: formData.get("option") ?? "",
    message: formData.get("message") ?? "",
    email: formData.get("email") ?? "",
    name: formData.get("name") ?? "",
    website: formData.get("website") ?? "",
  });

  if (!parsed.success) return invalid(parsed.error.issues[0]);

  const { website, ...contact } = parsed.data;
  if (website.trim()) return sent;

  // Sem como aplicar o limite, nada é enviado.
  const ipHash = await getIpHash();
  if (!ipHash || !isDatabaseConfigured) return failed;

  const reserved = await tryQuery("contact limit", () => reserveContactSlot(ipHash));
  if (reserved === undefined) return failed;
  if (!reserved) return { ok: false, message: contactFormContent.limited };

  if (await sendContactEmail(contact)) return sent;

  await tryQuery("contact limit release", () => releaseContactSlot(ipHash));
  return failed;
}

function invalid(issue: { message: string; path: PropertyKey[] } | undefined): ContactState {
  const field = issue?.path[0];
  return {
    ok: false,
    message: issue?.message ?? contactFormContent.errors.invalid,
    field: field === "website" ? undefined : (field as ContactState["field"]),
  };
}
