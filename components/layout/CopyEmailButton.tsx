"use client";

import { captureButtonClick } from "@/lib/analytics/track";
import { contactContent } from "@/lib/content";
import { useCopyEmail } from "@/lib/hooks/useCopyEmail";

function CopyIcon({ isCopied }: { isCopied: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {isCopied ? (
        <path d="M5 13l4 4L19 7" />
      ) : (
        <>
          <rect x="9" y="9" width="12" height="12" rx="3" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </>
      )}
    </svg>
  );
}

/** O endereço com o botão de copiar, na mesma pílula, e o aviso do resultado. */
export function CopyEmailButton() {
  const { result, copy } = useCopyEmail(contactContent.email);
  const mailto = `mailto:${contactContent.email}`;

  const trackClick = (buttonId: string, buttonLabel: string) =>
    captureButtonClick({ buttonId, buttonLabel, location: "contact_section", href: mailto });

  const handleCopy = () => {
    trackClick("contact_copy_email", contactContent.copyLabel);
    void copy();
  };

  return (
    // Ocupa a linha inteira: os outros links ficam juntos, na de baixo.
    <div className="relative max-w-full basis-full">
      <div className="flex min-h-12 w-fit max-w-full items-center rounded-full border-2 border-field bg-bg-primary text-text-primary">
        <a
          href={`${mailto}?subject=${contactContent.emailSubject}`}
          onClick={() => trackClick("contact_e-mail", contactContent.emailEventLabel)}
          className="flex min-h-12 min-w-0 items-center rounded-full pl-3 text-[0.9375rem] font-semibold wrap-anywhere transition-colors hover:text-accent sm:pr-1.5 sm:pl-[26px] sm:text-lg"
        >
          {contactContent.email}
        </a>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={contactContent.copyLabel}
          title={contactContent.copyLabel}
          className="button-feedback mr-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:mr-2"
        >
          <CopyIcon isCopied={result === "copied"} />
        </button>
      </div>
      {/* O espaço do aviso é fixo no celular e fora do fluxo nas telas maiores: os links não se movem. */}
      <span
        role="status"
        className="mt-1 block min-h-[1lh] pl-4 text-base text-text-secondary sm:absolute sm:top-full sm:left-0 sm:pl-[26px] sm:whitespace-nowrap"
      >
        {result === "copied" && contactContent.copied}
        {result === "failed" && contactContent.copyFailed}
      </span>
    </div>
  );
}
