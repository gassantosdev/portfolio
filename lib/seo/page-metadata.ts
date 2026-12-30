import type { Metadata } from "next";
import { heroContent, siteConfig } from "@/lib/content";

type PageSeo = { title: string; description: string };

/** O que toda página pública mostra quando o link dela é compartilhado. */
export function sharingMetadata({ title, description }: PageSeo, url: string): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url,
      title,
      description,
      siteName: siteConfig.name,
      images: [
        { url: "/opengraph-image", width: 1200, height: 630, alt: `${siteConfig.name} — ${heroContent.tagline}` },
      ],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}

/** Metadados completos de uma página. `path` começa com barra; o do início é vazio. */
export function pageMetadata(seo: PageSeo, path: string): Metadata {
  const url = `${siteConfig.url}${path}`;

  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: url },
    ...sharingMetadata(seo, url),
  };
}
