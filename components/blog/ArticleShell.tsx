import type { ReactNode } from "react";

export function ArticleShell({ children }: { children: ReactNode }) {
  return (
    // A quebra de palavra é herdada: título, texto e comentários cabem em 320 px.
    <article className="min-h-screen px-4 pt-12 pb-28 wrap-break-word md:px-8">
      <div className="mx-auto w-full max-w-3xl">{children}</div>
    </article>
  );
}
