import Image from "next/image";
import {
  PortableText,
  type PortableTextBlock,
  type PortableTextComponents,
} from "@portabletext/react";
import { CodeBlock } from "@/components/blog/CodeBlock";
import { urlForImage } from "@/lib/sanity/image";

// O espaço entre os blocos vem do contêiner do artigo; aqui fica só o que passa dele.
const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="font-display mt-6 text-[28px] leading-[1.25] font-semibold tracking-[-0.025em]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="font-display mt-3 text-[22px] leading-[1.3] font-semibold tracking-[-0.02em]">
        {children}
      </h3>
    ),
    normal: ({ children }) => <p>{children}</p>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-accent pl-5 italic">{children}</blockquote>
    ),
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    code: ({ children }) => (
      <code className="rounded bg-bg-control px-1.5 py-0.5 font-mono text-[15px] text-accent">
        {children}
      </code>
    ),
    link: ({ children, value }) => (
      <a
        href={value?.href}
        className="text-accent underline underline-offset-[5px] transition-colors hover:text-text-primary"
        target={value?.href?.startsWith("http") ? "_blank" : undefined}
        rel={value?.href?.startsWith("http") ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    ),
  },
  types: {
    image: ({ value }) => {
      if (!value?.asset) return null;

      const imageUrl = urlForImage(value).width(1200).fit("max").url();

      return (
        <figure className="my-3">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[28px]">
            <Image
              src={imageUrl}
              alt={value.alt ?? ""}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 720px"
            />
          </div>
          {value.caption && (
            <figcaption className="mt-3 text-center text-base text-text-secondary">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
    code: ({ value }) => <CodeBlock code={value.code} language={value.language} />,
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-2 pl-6">{children}</ol>,
  },
};

type PortableTextRendererProps = {
  value: PortableTextBlock[] | null | undefined;
};

export function PortableTextRenderer({ value }: PortableTextRendererProps) {
  return <PortableText value={value} components={components} />;
}
