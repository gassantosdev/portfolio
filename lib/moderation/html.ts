/**
 * Páginas dos links de e-mail: HTML próprio, fora do React. As cores repetem os
 * tokens de app/globals.css e o tema segue o sistema.
 */
const STYLES = `
    :root { color-scheme: light dark; --bg-primary: #ffffff; --bg-secondary: #f5f7fc; --text-primary: #0a1030; --text-secondary: #505a85; --accent: #2350f5; --field: #8791b8; --action: #ff8a1f; --on-action: #0a1030; --danger: #b42318; }
    @media (prefers-color-scheme: dark) {
      :root { --bg-primary: #0a1030; --bg-secondary: #121a42; --text-primary: #f5f7fc; --text-secondary: #aeb7d9; --accent: #9db2ff; --danger: #fca5a5; }
    }
    * { box-sizing: border-box; }
    body { display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 24px; background: var(--bg-primary); color: var(--text-primary); font-family: "Hanken Grotesk", system-ui, sans-serif; font-size: 1.125rem; line-height: 1.6; overflow-wrap: anywhere; }
    main { width: 100%; max-width: 560px; padding: 32px 24px; border-radius: 28px; background: var(--bg-secondary); }
    h1 { margin: 0 0 16px; font-family: Sora, system-ui, sans-serif; font-size: clamp(32px, 4vw, 48px); font-weight: 600; line-height: 1.12; letter-spacing: -0.035em; text-wrap: balance; }
    h1.error { color: var(--danger); }
    p { margin: 0; color: var(--text-secondary); }
    a { display: inline-flex; align-items: center; min-height: 44px; margin-top: 24px; color: var(--text-primary); font-weight: 600; text-underline-offset: 5px; }
    a:hover { color: var(--accent); }
    label { display: block; margin: 24px 0 6px; color: var(--text-secondary); font-size: 1rem; }
    textarea { display: block; width: 100%; min-height: 120px; padding: 16px 20px; border: 2px solid var(--field); border-radius: 28px; background: var(--bg-primary); color: var(--text-primary); font: inherit; resize: vertical; }
    button { min-height: 48px; margin-top: 12px; padding: 0 24px; border: 0; border-radius: 999px; background: var(--action); color: var(--on-action); font: inherit; font-size: 1rem; font-weight: 600; cursor: pointer; }
    a:focus-visible, button:focus-visible, textarea:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
  `;

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** `content` é HTML já escapado; o título é escapado aqui. */
function htmlDocument(title: string, content: string) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${escapeHtml(title)}</title>
  <style>${STYLES}</style>
</head>
<body>
  <main>
    ${content}
  </main>
</body>
</html>`;
}

export function moderationPage(title: string, message: string, success = true) {
  return htmlDocument(
    title,
    `<h1${success ? "" : ' class="error"'}>${escapeHtml(title)}</h1>
    <p>${escapeHtml(message)}</p>
    <a href="/blog/admin/comentarios">Ir para o painel</a>`
  );
}

export function rejectFormPage(token: string) {
  return htmlDocument(
    "Rejeitar comentário",
    `<h1>Rejeitar comentário</h1>
    <p>Informe o motivo da rejeição. Este campo é obrigatório.</p>
    <form method="POST">
      <input type="hidden" name="token" value="${escapeHtml(token)}" />
      <label for="reason">Motivo</label>
      <textarea id="reason" name="reason" required minlength="3" maxlength="500" placeholder="Descreva o motivo..."></textarea>
      <button type="submit">Confirmar rejeição</button>
    </form>`
  );
}
