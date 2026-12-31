import type { ReactNode } from "react";
import { BrandMark } from "@/components/layout/BrandMark";
import { FooterColumn } from "@/components/layout/FooterColumn";
import { UnderlinedText } from "@/components/layout/UnderlinedText";
import { WindMesh } from "@/components/ui/WindMesh";
import { contactContent, footerContent, siteConfig } from "@/lib/content";

const contactLinks = [
  {
    label: contactContent.email,
    href: `mailto:${contactContent.email}?subject=${contactContent.emailSubject}`,
  },
  ...contactContent.links,
];

export function SiteFooter({ recentPosts }: { recentPosts?: ReactNode }) {
  return (
    // O contorno de foco do site não tem contraste sobre o fundo escuro do rodapé.
    <footer className="relative bg-footer text-base text-on-footer [&_a:focus-visible]:outline-on-footer">
      {/* Da base até 65% da altura. O fundo é escuro nos dois temas, por isso a linha é clara. */}
      <WindMesh className="bottom-0 left-0 h-[65%] w-full mask-t-from-0% mask-t-to-100% opacity-[0.075] [--color-mesh:var(--color-on-footer-muted)] lg:opacity-15" />
      <div className="relative mx-auto max-w-[1080px] px-6 pt-[88px] pb-10">
        <div className="flex flex-wrap items-center gap-x-10 gap-y-6 pb-16">
          {/* A metade "produto" da marca fica clara sobre o fundo escuro. */}
          <BrandMark
            label={footerContent.markLabel}
            className="h-[70px] w-[140px] flex-none [--color-brand-product:var(--color-on-footer)]"
          />
          <div className="min-w-0 flex-[1_1_320px]">
            <p className="font-display text-[1.75rem] leading-tight tracking-[-0.025em]">{siteConfig.name}</p>
            <p className="mt-1.5 text-lg text-balance text-on-footer-muted">{footerContent.tagline}</p>
          </div>
        </div>

        <nav
          aria-label={footerContent.navigationLabel}
          className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,210px),1fr))] gap-x-8 gap-y-10"
        >
          <FooterColumn title={footerContent.services.title} links={footerContent.services.links} />
          <FooterColumn title={footerContent.site.title} links={footerContent.site.links} />
          {recentPosts}
          <FooterColumn title={footerContent.contactTitle} links={contactLinks} />
        </nav>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-[0.9375rem] text-on-footer-muted">
          <p>
            {`© ${new Date().getFullYear()} ${siteConfig.name}. ${footerContent.legalNotice}`}
          </p>
          <a href="#topo" className="inline-flex min-h-11 items-center text-on-footer">
            <UnderlinedText>{footerContent.backToTop}</UnderlinedText>
          </a>
        </div>
      </div>
    </footer>
  );
}
