import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { captureButtonClick } from "@/lib/analytics/track";
import { contactFormContent } from "@/lib/contact-form-content";
import { sendContactMessage, type ContactState } from "@/lib/contact/actions";

const initialState: ContactState = { ok: false, message: "" };
const emptyFields = { option: "", message: "", email: "", name: "" };
const readyTexts = new Set(contactFormContent.options.map((option) => option.text.trim()));

export function useContactForm() {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);
  const [fields, setFields] = useState(emptyFields);
  const [handledState, setHandledState] = useState(state);

  // Limpa os campos durante a renderização em que chega uma resposta de sucesso.
  if (handledState !== state) {
    setHandledState(state);
    if (state.ok) setFields(emptyFields);
  }

  useEffect(() => {
    if (!state.ok) return;
    captureButtonClick({
      buttonId: "contact_form_submit",
      buttonLabel: contactFormContent.submit,
      location: "contact_section",
    });
  }, [state]);

  const change = (field: keyof typeof emptyFields, value: string) =>
    setFields((current) => ({ ...current, [field]: value }));

  // O texto pronto só entra onde a pessoa ainda não escreveu nada.
  const chooseOption = (id: string) => {
    const text = contactFormContent.options.find((option) => option.id === id)?.text ?? "";
    setFields((current) => {
      const typed = current.message.trim();
      const isUntouched = !typed || readyTexts.has(typed);
      return { ...current, option: id, message: isUntouched ? text : current.message };
    });
  };

  // Com `action` sozinho, o React reinicia o formulário e desmarca a opção, mesmo na falha.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };

  return { state, formAction, pending, fields, change, chooseOption, submit };
}
