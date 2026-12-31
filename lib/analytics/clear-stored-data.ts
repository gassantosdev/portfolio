/**
 * Apaga os cookies e itens que o PostHog gravou antes do modo sem cookies.
 * Só os da chave do projeto: o resto do navegador, como o tema, fica.
 */
export function clearStoredAnalyticsData(key: string) {
  const prefix = `ph_${key}_`;

  ignoreBlocked(() => clearItems(window.localStorage, prefix));
  ignoreBlocked(() => clearItems(window.sessionStorage, prefix));
  ignoreBlocked(() => clearCookies(prefix));
}

/** Com o armazenamento bloqueado, o navegador lança erro já na leitura. */
function ignoreBlocked(task: () => void) {
  try {
    task();
  } catch {
    // Bloqueado: não há o que apagar.
  }
}

function clearItems(storage: Storage, prefix: string) {
  Object.keys(storage)
    .filter((name) => name.startsWith(prefix))
    .forEach((name) => storage.removeItem(name));
}

/**
 * Um cookie só sai com o mesmo domínio em que foi gravado, e o navegador não
 * informa qual foi: expira no host e em cada domínio acima dele.
 */
function clearCookies(prefix: string) {
  const labels = window.location.hostname.split(".");
  const domains = labels.slice(0, -1).map((_, index) => `; domain=.${labels.slice(index).join(".")}`);
  const names = document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0].trim())
    .filter((name) => name.startsWith(prefix));

  for (const name of names) {
    for (const domain of ["", ...domains]) {
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
  }
}
