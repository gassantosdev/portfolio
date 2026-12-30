import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

export const isDatabaseConfigured = Boolean(databaseUrl);

let client: NeonQueryFunction<false, false> | null = null;

/** Consulta por HTTP: o valor interpolado vai como parâmetro, nunca dentro do SQL. */
export function getDatabase(): NeonQueryFunction<false, false> {
  if (!databaseUrl) throw new Error("DATABASE_URL não configurada.");

  client ??= neon(databaseUrl);
  return client;
}
