/**
 * Consulta que não derruba a página nem a ação.
 * Devolve `undefined` quando falha e registra só o código do erro: a mensagem
 * original pode trazer nome, texto ou IP de quem comentou, ou o endereço do banco.
 */
export async function tryQuery<T>(label: string, query: () => Promise<T>): Promise<T | undefined> {
  try {
    return await query();
  } catch (error) {
    console.error(`${label} failed (${errorCode(error)})`);
    return undefined;
  }
}

function errorCode(error: unknown): string {
  const isCoded = error instanceof Error && "code" in error && typeof error.code === "string";
  return isCoded ? `code ${error.code}` : "no database code";
}
