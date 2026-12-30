import { existsSync } from "node:fs";
import { join } from "node:path";

const fileName = "gleydson-santos.jpg";

/**
 * Endereço da foto da página /sobre, ou null enquanto `public/gleydson-santos.jpg` não existe.
 * A página é estática: a verificação acontece no build.
 */
export function findAboutPhoto(publicDir = join(process.cwd(), "public")): string | null {
  return existsSync(join(publicDir, fileName)) ? `/${fileName}` : null;
}
