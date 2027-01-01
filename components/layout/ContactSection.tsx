import { ContactForm } from "@/components/layout/ContactForm";
import { ContactLink } from "@/components/layout/ContactLink";
import { CopyEmailButton } from "@/components/layout/CopyEmailButton";
import { WindMesh } from "@/components/ui/WindMesh";
import { contactContent } from "@/lib/content";

export function ContactSection() {
  return (
    <section data-reveal id="contato"aria-label={contactContent.label} className="mx-auto max-w-[1080px] px-6 pb-32">
      <div className="relative overflow-hidden rounded-[28px] bg-bg-secondary px-3 py-10 sm:px-10 lg:p-14">
        <WindMesh className="inset-0 size-full mesh-fade opacity-[0.075] lg:opacity-15" />

        {/* Na tela larga, o título e os links ficam à esquerda; no celular, os links vêm depois do formulário. */}
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
          <div>
            <h2 className="font-display m-0 text-[clamp(32px,4vw,48px)] leading-[1.12] tracking-[-0.035em] text-balance">
              {contactContent.title}
            </h2>
            <p className="mt-3.5 max-w-[640px] text-pretty text-text-secondary">{contactContent.description}</p>
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <ContactForm />
          </div>

          {/* O vão entre as linhas reserva o lugar do aviso de cópia. */}
          <div className="flex flex-wrap content-start items-center gap-x-8 gap-y-3 sm:gap-y-9 lg:col-start-1">
            <CopyEmailButton />
            {contactContent.links.map((link) => (
              <ContactLink key={link.label} label={link.label} href={link.href} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
