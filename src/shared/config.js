// Configuração única do site. Este arquivo também é lido pelo Node (vite.config.js e
// build/*), por isso não pode depender de nada que só exista no navegador.

// Endereço usado só no modo local (desenvolvimento e `npm run verify`), quando a variável
// VITE_API_URL não existe. Valor de exemplo: confirmar contra a porta real da API.
export const LOCAL_DEFAULT_API_URL = 'http://localhost:3000';

// Nome do modo de construção de publicação (`vite build --mode publish`).
export const PUBLISH_MODE = 'publish';

// Nome do modo de construção local, usado por `npm run build` e pelo `verify`. Não pode se
// chamar `local`: o Vite proíbe, por causa do sufixo `.local` dos arquivos .env.
export const LOCAL_BUILD_MODE = 'localbuild';

// Tempos das chamadas à API (NFR1.1 a NFR1.3), em milissegundos.
export const TIMING = Object.freeze({
  loadingMs: 1000,
  slowMs: 5000,
  timeoutMs: 60000,
});

/**
 * Lê o endereço da API a partir das variáveis de ambiente do Vite.
 * No modo de publicação nunca existe valor padrão (NFR6.1).
 * @param {{VITE_API_URL?: string, MODE?: string}} env
 * @returns {string} endereço sem barra no final
 */
export function resolveApiUrl(env = {}) {
  const raw = typeof env.VITE_API_URL === 'string' ? env.VITE_API_URL.trim() : '';
  if (raw === '') {
    if (env.MODE === PUBLISH_MODE) {
      throw new Error('VITE_API_URL não foi definida');
    }
    return LOCAL_DEFAULT_API_URL;
  }
  return raw.replace(/\/+$/, '');
}

// No Node não existe import.meta.env; nesse caso vale o modo local.
export const config = Object.freeze({
  apiUrl: resolveApiUrl(import.meta.env ?? {}),
  ...TIMING,
});
