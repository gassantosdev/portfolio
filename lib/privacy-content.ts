// Aviso de privacidade. Ao mudar o que o site coleta, mude o texto e a data.
import { companyContent, contactContent, siteConfig } from "@/lib/content";

export const privacyContent = {
  title: "Privacidade",
  description: "O que este site guarda, por quê e como pedir para apagar.",
  updatedAt: "Atualizado em 01/01/2027.",
  email: contactContent.email,
  sections: [
    {
      id: "responsavel",
      title: "Quem responde pelos dados",
      paragraphs: [
        `${siteConfig.name}, pela ${companyContent.name}, CNPJ ${companyContent.taxId}. Contato: ${contactContent.email}.`,
      ],
    },
    {
      id: "estatisticas",
      title: "Estatísticas de visita",
      paragraphs: [
        "O site registra páginas vistas, cliques em botões e buscas feitas no blog, para entender o que é útil. Não usa cookies para isso, não grava a sua tela e não guarda identificador no seu navegador.",
      ],
    },
    {
      id: "comentarios",
      title: "Comentários",
      paragraphs: [
        "Ao comentar, você envia o texto e, se quiser, um nome. Eles ficam guardados, publicados ou não, até você pedir a exclusão. O nome e o texto aprovados ficam visíveis a todos.",
        "O site também guarda um código gerado a partir do seu IP, para limitar envios repetidos. Depois de 30 dias, esse código é apagado assim que chega um novo comentário.",
      ],
    },
    {
      // A âncora `contato` já é a do formulário.
      id: "dados-de-contato",
      title: "Contato",
      paragraphs: [
        "A mensagem, o seu e-mail e o nome, se informado, chegam por e-mail e servem para responder a você. O site não os guarda no banco. Ele guarda um código gerado a partir do seu IP, que vale por 1 hora, para limitar envios repetidos, e o apaga na tentativa de envio seguinte.",
      ],
    },
    {
      id: "navegador",
      title: "No seu navegador",
      paragraphs: ["Fica guardada só a sua escolha de tema, claro ou escuro."],
    },
    {
      id: "compartilhamento",
      title: "Compartilhamento dos dados",
      paragraphs: [
        "Os dados passam por fornecedores de hospedagem, banco de dados, envio de e-mail e estatísticas, só para o site funcionar e para medir as visitas. Eles podem processar dados fora do Brasil.",
      ],
    },
    {
      id: "direitos",
      title: "Seus direitos",
      paragraphs: [
        "Para acessar, corrigir ou apagar seus dados, escreva para o e-mail acima. No caso de um comentário, informe o artigo e o texto.",
      ],
    },
  ],
};
