import { describe, expect, it } from "vitest";
import { articleData, questionsData, serializeData, servicesData, siteData } from "@/lib/seo/structured-data";
import { footerContent } from "@/lib/content";
import { questionsContent, services } from "@/lib/services-content";

const site = "https://gsantos.dev.br";

describe("dados estruturados", () => {
  it("apresentam o site, a pessoa e a empresa, ligados entre si", () => {
    const [website, person, company] = siteData()["@graph"];

    expect(website).toMatchObject({ "@type": "WebSite", url: site, inLanguage: "pt-BR", publisher: { "@id": company["@id"] } });
    expect(person).toMatchObject({
      "@type": "Person",
      name: "Gleydson Santos",
      jobTitle: "Desenvolvedor de software",
      url: `${site}/sobre`,
      sameAs: ["https://www.linkedin.com/in/gassantosdev/", "https://github.com/gassantosdev"],
      worksFor: { "@id": company["@id"] },
    });
    expect(company).toMatchObject({
      "@type": "Organization",
      name: "G Santos Soluções Tecnológicas",
      taxID: "44.623.610/0001-17",
      founder: { "@id": person["@id"] },
    });
  });

  it("dizem o mesmo que o rodapé sobre a empresa", () => {
    const company = siteData()["@graph"][2];

    expect(footerContent.legalNotice).toContain(company.name);
    expect(footerContent.legalNotice).toContain(company.taxID);
  });

  it("descrevem cada serviço da página, com o endereço do bloco", () => {
    expect(servicesData()["@graph"].map(({ name, description, url }) => [name, description, url])).toEqual(
      services.map(({ id, name, summary }) => [name, summary, `${site}/servicos#${id}`]),
    );
  });

  it("trazem as mesmas perguntas e respostas da página", () => {
    const [page] = questionsData()["@graph"];

    expect(page["@type"]).toBe("FAQPage");
    expect(page.mainEntity.map(({ name, acceptedAnswer }) => ({ question: name, answer: acceptedAnswer.text }))).toEqual(
      questionsContent.items,
    );
  });

  it("descrevem o artigo e omitem o que ele não tem", () => {
    const post = { title: "Um post", slug: "um-post", publishedAt: "2030-01-01T12:00:00Z" };

    expect(articleData({ ...post, excerpt: "Resumo", topic: "IA", tags: ["a", "b"] }, "https://exemplo.test/capa.png")).toMatchObject({
      "@type": "BlogPosting",
      headline: "Um post",
      description: "Resumo",
      datePublished: post.publishedAt,
      url: `${site}/blog/um-post`,
      image: "https://exemplo.test/capa.png",
      articleSection: "IA",
      keywords: ["a", "b"],
      author: { "@type": "Person", name: "Gleydson Santos", url: `${site}/sobre` },
    });
    const plain = JSON.parse(serializeData(articleData(post)));
    for (const field of ["description", "image", "articleSection", "keywords"]) expect(plain).not.toHaveProperty(field);
  });

  it("não deixam um texto fechar a tag script", () => {
    const text = serializeData({ headline: "</script><script>alert(1)</script>" });

    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual({ headline: "</script><script>alert(1)</script>" });
  });
});
