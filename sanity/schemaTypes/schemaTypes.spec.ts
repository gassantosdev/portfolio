import { codeInput } from "@sanity/code-input";
import { createSchema } from "sanity";
import { describe, expect, it } from "vitest";
import { schemaTypes } from "./index";

// Só o que o teste lê do schema já compilado pelo Sanity instalado.
type CompiledRule = { _rules: { flag: string; constraint?: unknown }[] };
type CompiledType = {
  name: string;
  validation?: CompiledRule[];
  fields?: { name: string; type: CompiledType }[];
  of?: CompiledType[];
  decorators?: { value: string }[];
  annotations?: CompiledType[];
};

// Campos que o próprio Sanity põe em toda imagem.
const imageInternals = ["asset", "media", "hotspot", "crop"];

const pluginTypes = codeInput().schema?.types;
const schema = createSchema({
  name: "blog",
  types: [...schemaTypes, ...(Array.isArray(pluginTypes) ? pluginTypes : [])],
});

function compiled(name: string) {
  return schema.get(name) as unknown as CompiledType;
}

function fieldOf(type: CompiledType, name: string) {
  const field = type.fields?.find((candidate) => candidate.name === name);
  if (!field) throw new Error(`Campo ausente no schema: ${name}`);
  return field.type;
}

// A regra "type" só repete o tipo, que já é conferido pelo nome.
function rulesOf({ validation = [] }: CompiledType) {
  return validation
    .flatMap((rule) => rule._rules)
    .filter(({ flag }) => flag !== "type")
    .map(({ flag, constraint }) => {
      if (flag === "uri") {
        const { options } = constraint as { options: { scheme: RegExp[]; allowRelative: boolean } };
        const schemes = options.scheme.map((scheme) => scheme.source);
        return [flag, { schemes, allowRelative: options.allowRelative }];
      }
      // Regra "custom" guarda uma função: basta registrar que ela existe.
      return flag === "custom" || constraint === undefined ? [flag] : [flag, constraint];
    });
}

// Forma dos dados gravados: nome, tipo, regras e o que há dentro.
function shapeOf(type: CompiledType): Record<string, unknown> {
  const rules = rulesOf(type);
  // Bloco de texto e bloco de código são conferidos à parte ou vêm do plugin.
  const isOpaque = ["block", "code", "slug"].includes(type.name);
  const fields = isOpaque
    ? []
    : (type.fields ?? []).filter(
        (field) => type.name !== "image" || !imageInternals.includes(field.name),
      );

  return {
    type: type.name,
    ...(rules.length > 0 && { rules }),
    ...(type.of && { of: type.of.map(shapeOf) }),
    ...(fields.length > 0 && {
      fields: fields.map((field) => ({ name: field.name, ...shapeOf(field.type) })),
    }),
  };
}

const required = ["presence", "required"];
const alt = { name: "alt", type: "string" };
const kinds = [
  "article",
  "book",
  "study",
  "video",
  "documentation",
  "publication",
  "course",
  "tool",
  "other",
];
const referenceShape = {
  type: "postReference",
  fields: [
    { name: "title", type: "string", rules: [required] },
    {
      name: "url",
      type: "url",
      rules: [["uri", { schemes: ["^http$", "^https$"], allowRelative: false }]],
    },
    { name: "kind", type: "string", rules: [["valid", kinds]] },
    { name: "note", type: "text" },
  ],
};

const topics = ["Banco de dados", "Ferramentas", "Web", "IA"];

function image(name: string) {
  return { name, type: "image", fields: [alt] };
}

describe("schemas compilados pelo Sanity", () => {
  it("são aceitos sem problemas", () => {
    expect((schema as unknown as { _validation: unknown[] })._validation).toEqual([]);
  });

  // Controle do teste acima: a lista vazia de problemas só vale se um erro aparecer nela.
  it("têm um tipo desconhecido apontado pelo Sanity", () => {
    const invalid = createSchema({
      name: "controle",
      types: [{ name: "x", type: "object", fields: [{ name: "a", type: "naoExiste" }] }],
    });

    expect((invalid as unknown as { _validation: unknown[] })._validation).not.toEqual([]);
  });

  it("mantêm os campos, tipos e obrigatoriedades do post", () => {
    const post = compiled("post");

    expect(post.fields?.map((field) => ({ name: field.name, ...shapeOf(field.type) }))).toEqual([
      { name: "title", type: "string", rules: [required] },
      // As regras "custom" são as que o Sanity põe em todo slug.
      { name: "slug", type: "slug", rules: [["custom"], ["custom"], required] },
      { name: "excerpt", type: "text", rules: [["max", 300]] },
      { name: "publishedAt", type: "datetime", rules: [required] },
      image("listImage"),
      image("heroImage"),
      image("ogImage"),
      // Sem a regra "required": o tema é opcional.
      { name: "topic", type: "string", rules: [["valid", topics]] },
      { name: "tags", type: "array", of: [{ type: "string" }] },
      {
        name: "body",
        type: "array",
        rules: [required],
        of: [
          { type: "block" },
          { type: "image", fields: [alt, { name: "caption", type: "string" }] },
          { type: "code" },
        ],
      },
      { name: "references", type: "array", of: [referenceShape] },
    ]);
  });

  it("mantêm os campos, tipos e obrigatoriedades da referência", () => {
    expect(shapeOf(compiled("postReference"))).toEqual(referenceShape);
  });

  it("mantêm os estilos, as marcas e a validação do link do texto", () => {
    const block = fieldOf(compiled("post"), "body").of?.[0] as CompiledType;
    const span = fieldOf(block, "children").of?.[0];

    expect(rulesOf(fieldOf(block, "style"))).toEqual([
      ["valid", ["normal", "h2", "h3", "blockquote"]],
    ]);
    expect(span?.decorators?.map(({ value }) => value)).toEqual(["strong", "em", "code"]);
    expect(span?.annotations?.map(shapeOf)).toEqual([
      {
        type: "link",
        fields: [
          {
            name: "href",
            type: "url",
            rules: [
              ["uri", { schemes: ["^http$", "^https$", "^mailto$"], allowRelative: true }],
            ],
          },
        ],
      },
    ]);
  });
});
