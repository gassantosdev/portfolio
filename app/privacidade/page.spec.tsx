import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import PrivacyPage, { metadata } from "@/app/privacidade/page";

const description = "O que este site guarda, por quê e como pedir para apagar.";

describe("página de privacidade", () => {
  afterEach(cleanup);

  it("publica título, descrição e endereço canônico próprios", () => {
    expect(metadata).toMatchObject({
      title: { absolute: "Privacidade | Gleydson Santos" },
      description,
      alternates: { canonical: "https://gsantos.dev.br/privacidade" },
    });
  });

  it("mostra os títulos e o texto completo, na ordem", () => {
    const { container } = render(<PrivacyPage />);

    const blocks = [...container.querySelectorAll("h1, h2, p")].map((element) => [
      element.tagName,
      element.textContent,
    ]);
    expect(blocks).toEqual([
      ["H1", "Privacidade"],
      ["P", `${description} Atualizado em 01/01/2027.`],
      ["H2", "Quem responde pelos dados"],
      [
        "P",
        "Gleydson Santos, pela G Santos Soluções Tecnológicas, CNPJ 44.623.610/0001-17. Contato: gassantos.dev@gmail.com.",
      ],
      ["H2", "Estatísticas de visita"],
      [
        "P",
        "O site registra páginas vistas, cliques em botões e buscas feitas no blog, para entender o que é útil. Não usa cookies para isso, não grava a sua tela e não guarda identificador no seu navegador.",
      ],
      ["H2", "Comentários"],
      [
        "P",
        "Ao comentar, você envia o texto e, se quiser, um nome. Eles ficam guardados, publicados ou não, até você pedir a exclusão. O nome e o texto aprovados ficam visíveis a todos.",
      ],
      [
        "P",
        "O site também guarda um código gerado a partir do seu IP, para limitar envios repetidos. Depois de 30 dias, esse código é apagado assim que chega um novo comentário.",
      ],
      ["H2", "Contato"],
      [
        "P",
        "A mensagem, o seu e-mail e o nome, se informado, chegam por e-mail e servem para responder a você. O site não os guarda no banco. Ele guarda um código gerado a partir do seu IP, que vale por 1 hora, para limitar envios repetidos, e o apaga na tentativa de envio seguinte.",
      ],
      ["H2", "No seu navegador"],
      ["P", "Fica guardada só a sua escolha de tema, claro ou escuro."],
      ["H2", "Compartilhamento dos dados"],
      [
        "P",
        "Os dados passam por fornecedores de hospedagem, banco de dados, envio de e-mail e estatísticas, só para o site funcionar e para medir as visitas. Eles podem processar dados fora do Brasil.",
      ],
      ["H2", "Seus direitos"],
      [
        "P",
        "Para acessar, corrigir ou apagar seus dados, escreva para o e-mail acima. No caso de um comentário, informe o artigo e o texto.",
      ],
    ]);
  });

  it("tem o link de e-mail para contato", () => {
    render(<PrivacyPage />);

    const link = screen.getByRole("link", { name: "gassantos.dev@gmail.com" });
    expect(link.getAttribute("href")).toBe("mailto:gassantos.dev@gmail.com");
  });
});
