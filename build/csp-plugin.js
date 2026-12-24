/**
 * Política de conteúdo (CSP) da página: só a própria origem, mais a origem da API para chamadas
 * (NFR5.6, NFR5.7). `data:` em imagens e fontes é necessário porque o CSS do Bootstrap embute
 * ícones SVG; `blob:` e a origem da API em imagens são a prévia e as fotos do feed.
 * @param {string} apiUrl endereço configurado da API
 * @returns {string}
 */
export function buildCsp(apiUrl) {
  const apiOrigin = new URL(apiUrl).origin;
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    `img-src 'self' data: blob: ${apiOrigin}`,
    "font-src 'self' data:",
    `connect-src 'self' ${apiOrigin}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

/**
 * Plugin do Vite que injeta a tag da política no index.html, só na construção: o servidor de
 * desenvolvimento injeta código inline para recarga rápida e não aceitaria a política.
 * @param {string} apiUrl endereço configurado da API
 */
export function cspPlugin(apiUrl) {
  const content = buildCsp(apiUrl);
  return {
    name: 'jb-content-security-policy',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}
