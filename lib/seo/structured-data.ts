import { companyContent, contactContent, siteConfig } from "@/lib/content";
import type { Post } from "@/lib/sanity/types";
import { seoContent } from "@/lib/seo-content";
import { questionsContent, services } from "@/lib/services-content";

const CONTEXT = "https://schema.org";
const LANGUAGE = "pt-BR";
const aboutUrl = `${siteConfig.url}/sobre`;
const personId = `${siteConfig.url}/#gleydson-santos`;
const companyId = `${siteConfig.url}/#empresa`;

const personReference = { "@type": "Person", "@id": personId, name: siteConfig.name, url: aboutUrl };
const companyReference = { "@type": "Organization", "@id": companyId, name: companyContent.name, url: siteConfig.url };

/** Quem é a pessoa, qual é a empresa e de quem é o site. */
export function siteData() {
  const website = {
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#site`,
    name: siteConfig.name,
    url: siteConfig.url,
    description: seoContent.home.description,
    inLanguage: LANGUAGE,
    publisher: { "@id": companyId },
  };
  const person = {
    ...personReference,
    ...seoContent.person,
    sameAs: contactContent.links.map(({ href }) => href),
    worksFor: { "@id": companyId },
  };
  const company = {
    ...companyReference,
    taxID: companyContent.taxId,
    email: contactContent.email,
    founder: { "@id": personId },
  };

  return { "@context": CONTEXT, "@graph": [website, person, company] as const };
}

export function servicesData() {
  return {
    "@context": CONTEXT,
    "@graph": services.map(({ id, name, summary }) => ({
      "@type": "Service",
      name,
      description: summary,
      url: `${siteConfig.url}/servicos#${id}`,
      provider: companyReference,
    })),
  };
}

/** As perguntas frequentes de /servicos. */
export function questionsData() {
  const page = {
    "@type": "FAQPage",
    url: `${siteConfig.url}/servicos#${questionsContent.id}`,
    inLanguage: LANGUAGE,
    mainEntity: questionsContent.items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };

  return { "@context": CONTEXT, "@graph": [page] as const };
}

type ArticlePost = Pick<Post, "title" | "slug" | "publishedAt" | "excerpt" | "topic" | "tags">;

// A consulta devolve null no que falta no post, e campo nulo não deve sair no resultado.
export function articleData(post: ArticlePost, imageUrl?: string) {
  const url = `${siteConfig.url}/blog/${post.slug}`;

  return {
    "@context": CONTEXT,
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt ?? undefined,
    datePublished: post.publishedAt,
    url,
    mainEntityOfPage: url,
    image: imageUrl,
    articleSection: post.topic ?? undefined,
    keywords: post.tags ?? undefined,
    inLanguage: LANGUAGE,
    author: personReference,
    publisher: companyReference,
  };
}

/** Texto seguro para uma tag script: nenhum conteúdo consegue fechá-la. */
export const serializeData = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
