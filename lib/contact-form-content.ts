import { contactContent } from "@/lib/content";

const SUBJECT = "Contato pelo site";

export const contactFormContent = {
  options: [
    {
      id: "sistema",
      label: "Sistema sob medida",
      subject: `${SUBJECT}: Sistema sob medida`,
      text: "Olá, Gleydson. Quero conversar sobre um sistema sob medida. Hoje o processo funciona assim: ",
    },
    {
      id: "integracao",
      label: "Integração",
      subject: `${SUBJECT}: Integração`,
      text: "Olá, Gleydson. Quero conversar sobre integração de sistemas. Hoje os sistemas que precisam conversar são: ",
    },
    {
      id: "painel",
      label: "Painel de gestão",
      subject: `${SUBJECT}: Painel de gestão`,
      text: "Olá, Gleydson. Quero conversar sobre um painel de gestão. Hoje os números que preciso acompanhar vêm de: ",
    },
    {
      id: "ia",
      label: "IA aplicada",
      subject: `${SUBJECT}: IA aplicada`,
      text: "Olá, Gleydson. Quero conversar sobre IA aplicada. Hoje a tarefa que mais toma tempo é: ",
    },
    {
      id: "nao-sei",
      label: "Ainda não sei",
      subject: SUBJECT,
      text: "Olá, Gleydson. Ainda não sei qual é a melhor solução. O que acontece hoje é: ",
    },
  ],
  subject: SUBJECT,
  optionsLabel: "Assunto (opcional)",
  messageLabel: "Sua mensagem",
  emailLabel: "Seu e-mail",
  nameLabel: "Seu nome (opcional)",
  submit: "Enviar mensagem",
  submitting: "Enviando...",
  privacyLink: { label: "Aviso de privacidade", href: "/privacidade" },
  errors: {
    messageTooShort: "Mensagem muito curta.",
    messageTooLong: "Mensagem muito longa.",
    messageUntouched: "Conte um pouco sobre o que você precisa.",
    email: "Informe um e-mail válido.",
    name: "Nome muito longo.",
    option: "Opção inválida.",
    invalid: "Dados inválidos.",
  },
  sent: "Mensagem enviada. Obrigado por escrever.",
  limited: `Você já enviou uma mensagem há menos de uma hora. Tente mais tarde ou escreva para ${contactContent.email}.`,
  failed: `Não foi possível enviar a mensagem. Tente de novo ou escreva para ${contactContent.email}.`,
};
