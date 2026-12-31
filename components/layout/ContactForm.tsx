"use client";

import Link from "next/link";
import { ContactOptions } from "@/components/layout/ContactOptions";
import { UnderlinedText } from "@/components/layout/UnderlinedText";
import { FormField } from "@/components/ui/FormField";
import { contactFormContent as content } from "@/lib/contact-form-content";
import {
  CONTACT_EMAIL_MAX,
  CONTACT_MESSAGE_MAX,
  CONTACT_MESSAGE_MIN,
  CONTACT_NAME_MAX,
} from "@/lib/contact/limits";
import { useContactForm } from "@/lib/hooks/useContactForm";

export function ContactForm() {
  const { state, formAction, pending, fields, change, chooseOption, submit } = useContactForm();
  // Sem a resposta anterior durante o envio, um aviso repetido volta a ser anunciado.
  const message = pending ? "" : state.message;
  const errorOf = (field: typeof state.field) => (state.field === field ? message : "");
  const isShownOnField = state.field !== undefined && state.field !== "option";

  return (
    <form action={formAction} onSubmit={submit} className="flex max-w-[640px] flex-col gap-5">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <ContactOptions selected={fields.option} onSelect={chooseOption} />

      <FormField
        name="message"
        id="contact-message"
        label={content.messageLabel}
        value={fields.message}
        max={CONTACT_MESSAGE_MAX}
        minLength={CONTACT_MESSAGE_MIN}
        onChange={(value) => change("message", value)}
        error={errorOf("message")}
        multiline
        required
      />
      <FormField
        name="email"
        id="contact-email"
        type="email"
        autoComplete="email"
        label={content.emailLabel}
        value={fields.email}
        max={CONTACT_EMAIL_MAX}
        onChange={(value) => change("email", value)}
        error={errorOf("email")}
        hideCounter
        required
      />
      <FormField
        name="name"
        id="contact-name"
        autoComplete="name"
        label={content.nameLabel}
        value={fields.name}
        max={CONTACT_NAME_MAX}
        onChange={(value) => change("name", value)}
        error={errorOf("name")}
        hideCounter
      />

      <button
        type="submit"
        disabled={pending}
        className="button-feedback min-h-12 self-start rounded-full bg-action px-6 font-semibold text-on-action disabled:opacity-50"
      >
        {pending ? content.submitting : content.submit}
      </button>

      <Link
        href={content.privacyLink.href}
        className="-mt-3 inline-flex min-h-11 items-center self-start text-base text-accent"
      >
        <UnderlinedText>{content.privacyLink.label}</UnderlinedText>
      </Link>

      {message && !state.ok && !isShownOnField && (
        <p className="text-base text-danger" role="alert">
          {message}
        </p>
      )}

      {/* A região existe desde o início para o leitor de tela anunciar o sucesso. */}
      <p className="text-base font-semibold text-accent empty:sr-only" role="status">
        {state.ok ? message : ""}
      </p>
    </form>
  );
}
