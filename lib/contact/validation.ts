import { z } from "zod";
import { contactFormContent } from "@/lib/contact-form-content";

export const CONTACT_MESSAGE_MIN = 10;
export const CONTACT_MESSAGE_MAX = 3000;
export const CONTACT_EMAIL_MAX = 254;
export const CONTACT_NAME_MAX = 80;

const { errors, options } = contactFormContent;
const readyTexts = new Set(options.map((option) => option.text.trim()));

export const contactSchema = z.object({
  // Vazio é nenhuma opção marcada.
  option: z.enum(["", ...options.map((option) => option.id)], errors.option),
  message: z
    .string()
    // O formulário envia a quebra de linha como `\r\n`.
    .transform((value) => value.replace(/\r\n?/g, "\n").trim())
    .pipe(
      z
        .string()
        .refine((value) => !readyTexts.has(value), { error: errors.messageUntouched, abort: true })
        .min(CONTACT_MESSAGE_MIN, errors.messageTooShort)
        .max(CONTACT_MESSAGE_MAX, errors.messageTooLong),
    ),
  email: z.string().trim().pipe(z.email(errors.email).max(CONTACT_EMAIL_MAX, errors.email)),
  // Em uma linha só: uma quebra imitaria os campos do corpo do e-mail.
  name: z
    .string()
    .transform((value) => value.replace(/\s+/g, " ").trim())
    .pipe(z.string().max(CONTACT_NAME_MAX, errors.name)),
  website: z.string(),
});

export type ContactMessage = Omit<z.infer<typeof contactSchema>, "website">;
