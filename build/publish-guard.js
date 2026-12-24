import { PUBLISH_MODE, resolveApiUrl } from '../src/shared/config.js';

/**
 * Resolve o endereço da API para a construção e, no modo de publicação, falha antes de gerar
 * qualquer arquivo se o endereço faltar ou não for https (NFR5.5, NFR6.1).
 * @param {{mode: string, env: Record<string, string | undefined>}} options
 * @returns {string} endereço da API, sem barra no final
 */
export function resolveBuildApiUrl({ mode, env }) {
  const apiUrl = resolveApiUrl({ VITE_API_URL: env.VITE_API_URL, MODE: mode });
  if (mode === PUBLISH_MODE && !apiUrl.startsWith('https://')) {
    throw new Error('VITE_API_URL precisa começar com https:// na publicação');
  }
  return apiUrl;
}
