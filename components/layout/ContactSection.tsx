import { ContactForm } from "@/components/layout/ContactForm";
import { ContactLink } from "@/components/layout/ContactLink";
import { CopyEmailButton } from "@/components/layout/CopyEmailButton";
import { contactContent } from "@/lib/content";

export function ContactSection() {
  return (
    <section
      id="contato"
      aria-label={contactContent.label}
      className="mx-auto max-w-[1080px] px-6 pb-32"
    >
      <h2 className="font-display m-0 text-[clamp(32px,4vw,48px)] leading-[1.12] tracking-[-0.035em] text-balance">
        {contactContent.title}
      </h2>
      <p className="mt-3.5 max-w-[640px] text-pretty text-text-secondary">{contactContent.description}</p>
      <ContactForm />
      <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3">
        <CopyEmailButton />
        {contactContent.links.map((link) => (
          <ContactLink key={link.label} label={link.label} href={link.href} />
        ))}
      </div>
    </section>
  );
}
