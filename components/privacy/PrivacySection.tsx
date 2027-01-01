import { UnderlinedText } from "@/components/layout/UnderlinedText";

type PrivacySectionProps = {
  id: string;
  title: string;
  paragraphs: string[];
  /** Vira link onde aparecer no texto. */
  email: string;
};

function linkEmail(text: string, email: string) {
  const [before, after] = text.split(email);
  if (after === undefined) return text;

  return (
    <>
      {before}
      <a href={`mailto:${email}`} className="text-accent transition-colors hover:text-text-primary">
        <UnderlinedText>{email}</UnderlinedText>
      </a>
      {after}
    </>
  );
}

export function PrivacySection({ id, title, paragraphs, email }: PrivacySectionProps) {
  return (
    <section aria-labelledby={id} className="mt-14">
      <h2 id={id} className="font-display m-0 text-[clamp(30px,3.4vw,40px)] leading-[1.15] tracking-[-0.035em] text-balance">
        {title}
      </h2>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="mt-4.5 text-pretty text-text-secondary">
          {linkEmail(paragraph, email)}
        </p>
      ))}
    </section>
  );
}
