"use client";

import { StatusMessage } from "@/components/layout/StatusMessage";
import { errorPagesContent } from "@/lib/content";

type ErrorPageProps = {
  /** Não é exibido: o erro técnico não chega a quem visita. */
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ retry }: ErrorPageProps) {
  const { title, description, retry: retryLabel } = errorPagesContent.failure;

  return (
    <StatusMessage title={title} description={description}>
      <button
        type="button"
        onClick={() => retry()}
        className="button-feedback min-h-12 rounded-full bg-action px-6 font-semibold text-on-action"
      >
        {retryLabel}
      </button>
    </StatusMessage>
  );
}
