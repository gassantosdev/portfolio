import type { ReactNode } from "react";

export function ArticleShell({ children }: { children: ReactNode }) {
  return (
    // A quebra de palavra é herdada: título, texto e comentários cabem em 320 px.
    <article className="mx-auto max-w-[768px] px-6 pt-16 pb-28 wrap-break-word">{children}</article>
  );
}
