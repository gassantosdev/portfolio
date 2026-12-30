import { createSchema } from "sanity";
import { expect, it } from "vitest";

// Controle de schemaTypes.spec.ts: lista vazia de problemas só vale se um erro aparecer nela.
it("o Sanity aponta um tipo que não conhece", () => {
  const schema = createSchema({
    name: "controle",
    types: [{ name: "x", type: "object", fields: [{ name: "a", type: "naoExiste" }] }],
  });

  expect((schema as unknown as { _validation: unknown[] })._validation).not.toEqual([]);
});
