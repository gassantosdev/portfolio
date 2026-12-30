/** Sem acento e em minúsculas, para "migracao" achar "Migração". */
export function normalizeForSearch(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
