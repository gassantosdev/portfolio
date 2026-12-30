// Carregado pelo `node --import` no servidor do e2e: responde no lugar do Sanity,
// com um único artigo fictício. Listas vêm vazias, como num projeto sem posts.
const sanityHost = /^projeto-ficticio\.(api|apicdn)\.sanity\.io$/;
const slug = "artigo-ficticio";

const longWord = "palavrafictícia".repeat(6);
const longLine = `const ${"nomeComprido".repeat(12)} = "valor fictício"; // comentário 42`;
const image = {
  asset: { _ref: "image-abc123-2000x1000-jpg", _type: "reference" },
  alt: "Imagem fictícia",
};

function span(text, marks = []) {
  return { _type: "span", _key: `span-${text.length}-${marks.join("-")}`, text, marks };
}

function block(_key, children, extra = {}) {
  return { _type: "block", _key, style: "normal", markDefs: [], children, ...extra };
}

const post = {
  _id: "post-1",
  slug,
  title: `Artigo fictício com ${longWord}`,
  excerpt: `Resumo fictício com ${longWord}`,
  publishedAt: "2026-12-29T21:28:00-03:00",
  topic: "IA",
  tags: ["etiqueta fictícia", longWord],
  heroImage: image,
  body: [
    block("h2", [span("Seção fictícia")], { style: "h2" }),
    block("h3", [span(longWord)], { style: "h3" }),
    block("p", [span(`${longWord} `), span(longWord, ["code"]), span(" um link", ["link"])], {
      markDefs: [{ _type: "link", _key: "link", href: "https://exemplo.test/link" }],
    }),
    block("quote", [span("Citação fictícia")], { style: "blockquote" }),
    block("bullet", [span("Item com marcador")], { listItem: "bullet", level: 1 }),
    block("number", [span("Item numerado")], { listItem: "number", level: 1 }),
    { _type: "image", _key: "image", ...image, caption: "Legenda fictícia" },
    { _type: "code", _key: "code", code: longLine, language: "typescript" },
    { _type: "code", _key: "table", code: `| ${"coluna fictícia | ".repeat(10)}`, language: "text" },
  ],
  references: [
    { _key: "a", kind: "article", title: longWord, url: `https://exemplo.test/${"a".repeat(90)}` },
    { _key: "b", kind: "book", title: "Livro fictício", note: longWord },
  ],
};

function resultFor(url) {
  const requested = url.searchParams.get("$slug");
  // Sem `$slug`, a consulta é de lista.
  if (requested === null) return [];
  return JSON.parse(requested) === slug ? post : null;
}

const realFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input, "http://localhost");

  if (!sanityHost.test(url.hostname)) return realFetch(input, init);

  return Response.json({ result: resultFor(url) });
};
