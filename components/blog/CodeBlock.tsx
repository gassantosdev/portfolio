"use client";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";

const LANGUAGE_MAP: Record<string, string> = {
  typescript: "typescript",
  javascript: "javascript",
  js: "javascript",
  bash: "bash",
  shell: "bash",
  json: "json",
  sql: "sql",
  text: "text",
};

const preClassName =
  "blog-code m-0 overflow-x-auto rounded-[18px] bg-bg-secondary p-5 font-mono text-[15px] leading-[1.7] focus-visible:outline-3 focus-visible:outline-accent sm:p-7";

type CodeBlockProps = {
  code: string;
  language?: string;
};

export function CodeBlock({ code, language = "" }: CodeBlockProps) {
  const mapped = Object.hasOwn(LANGUAGE_MAP, language) ? LANGUAGE_MAP[language] : "text";

  // Quem usa teclado precisa alcançar o bloco para rolar a linha longa: daí o tabIndex.
  if (mapped === "text") {
    return (
      <pre tabIndex={0} className={preClassName}>
        <code>{code}</code>
      </pre>
    );
  }

  return (
    <SyntaxHighlighter
      language={mapped}
      useInlineStyles={false}
      // Sem isto, a lib põe as cores do tema padrão dela no <code>.
      codeTagProps={{ className: `language-${mapped}` }}
      className={preClassName}
      tabIndex={0}
    >
      {code}
    </SyntaxHighlighter>
  );
}
