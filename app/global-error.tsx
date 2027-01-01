"use client";

import { useLayoutEffect } from "react";
import { errorPagesContent } from "@/lib/content";
import { applyPreferredTheme } from "@/lib/theme";
import ErrorPage from "./error";
import { fontVariables } from "./fonts";
import "./globals.css";

/** Substitui o layout principal, por isso traz o próprio documento, estilo e tema. */
export default function GlobalError(props: React.ComponentProps<typeof ErrorPage>) {
  // O script do <head> não roda quando o React monta esta tela no navegador.
  useLayoutEffect(applyPreferredTheme, []);

  return (
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <body className="antialiased">
        <title>{errorPagesContent.failure.title}</title>
        <main>
          <ErrorPage {...props} />
        </main>
      </body>
    </html>
  );
}
