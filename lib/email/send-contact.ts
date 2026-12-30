import { Resend } from "resend";
import { contactFormContent } from "@/lib/contact-form-content";
import type { ContactMessage } from "@/lib/contact/validation";
import { contactContent } from "@/lib/content";

/** Falso quando o envio não se confirma. Nada do que foi digitado vai para o log. */
export async function sendContactEmail({ option, message, email, name }: ContactMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return fail();

  const chosen = contactFormContent.options.find((item) => item.id === option);

  try {
    const { data, error } = await new Resend(apiKey).emails.send({
      from,
      to: contactContent.email,
      replyTo: email,
      subject: chosen?.subject ?? contactFormContent.subject,
      text: `Nome: ${name || "não informado"}\nE-mail: ${email}\n\n${message}`,
    });
    return !error && data?.id ? true : fail();
  } catch {
    return fail();
  }
}

function fail(): false {
  console.error("contact email failed");
  return false;
}
