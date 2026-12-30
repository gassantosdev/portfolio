/**
 * Leitura que não derruba a página.
 * Devolve `undefined` quando falha; `null` continua significando "não existe".
 */
export async function tryRead<T>(read: Promise<T>, label: string): Promise<T | undefined> {
  try {
    return await read;
  } catch {
    // Sem o erro original: a mensagem do cliente pode trazer a consulta e os parâmetros.
    console.error(`${label} read failed`);
    return undefined;
  }
}
