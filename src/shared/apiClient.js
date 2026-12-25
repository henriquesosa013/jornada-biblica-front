import { TIMING } from './config.js';

// Textos exatos da API que a decisão usa (functional-spec, "Resultado das chamadas").
const EMAIL_IN_USE_TEXT = 'usuario ja existe';
const ALREADY_ANSWERED_TEXT = 'você já respondeu essa pergunta';
const TOKEN_ERROR_TEXT = 'erro no token';
const WRONG_PASSWORD_TEXT = 'senha incorreta';

const failure = (kind) => ({ ok: false, kind });

function parseBody(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// Mapeamentos que dependem da rota. Fora deles, vale o mapeamento geral de `interpret`.
function classifyByRoute(route, status, body) {
  if (route === 'POST /register' && status === 400 && body?.erro === EMAIL_IN_USE_TEXT) {
    return 'email-in-use';
  }
  if (route === 'DELETE /users/me' && status === 400 && body?.erro === WRONG_PASSWORD_TEXT) {
    return 'bad-credentials';
  }
  if (route === 'POST /login' && status === 403) return 'suspended';
  if (route === 'POST /login' && (status === 404 || status === 400)) {
    return 'bad-credentials';
  }
  if (
    route === 'POST /questions/answer' &&
    status === 400 &&
    body?.erro === ALREADY_ANSWERED_TEXT
  ) {
    return 'already-answered';
  }
  return null;
}

/**
 * ApiClient: único lugar que fala com a API (ADR-002). Devolve sempre `{ok: true, data}` ou
 * `{ok: false, kind}`, com `kind` em: email-in-use, bad-credentials, session-expired,
 * already-answered, conflict, suspended, limit, unavailable, unexpected. Nunca lança por causa de uma
 * resposta da API.
 *
 * @param {object} options
 * @param {string} options.baseUrl endereço configurado da API (VITE_API_URL)
 * @param {ReturnType<import('./sessionStore.js').createSessionStore>} options.sessionStore
 * @param {typeof fetch} [options.fetchImpl]
 * @param {{loadingMs: number, slowMs: number, timeoutMs: number}} [options.timing]
 * @param {() => string} [options.pageProtocol] protocolo da página (padrão: location.protocol)
 */
export function createApiClient({
  baseUrl,
  sessionStore,
  fetchImpl = (...args) => globalThis.fetch(...args),
  timing = TIMING,
  pageProtocol = () => globalThis.location?.protocol ?? '',
}) {
  const base = new URL(baseUrl);
  const basePath = base.pathname.replace(/\/+$/, '');
  // Chamadas em andamento que levam token: abortadas quando a sessão termina.
  const pending = new Set();

  const stopListening = sessionStore.subscribe((state) => {
    if (state.status !== 'signed-out') return;
    for (const call of pending) {
      if (call.auth && call.cause === null) {
        call.cause = 'session';
        call.controller.abort();
      }
    }
  });

  function buildUrl(path) {
    // Endereço completo ou começando em `//` só passa se a origem final for a configurada.
    if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(path)) return new URL(path);
    return new URL(`${base.origin}${basePath}${path.startsWith('/') ? '' : '/'}${path}`);
  }

  function interpret({ response, text, route, auth, generation, discardBody }) {
    const body = parseBody(text);
    if (response.ok) {
      // O corpo de POST /register repetia a senha na API atual: nunca chega a ninguém (NFR5.1).
      return { ok: true, data: discardBody ? null : body };
    }
    const byRoute = classifyByRoute(route, response.status, body);
    if (byRoute) return failure(byRoute);

    const tokenRefused =
      response.status === 401 || (response.status === 400 && body?.mensagem === TOKEN_ERROR_TEXT);
    if (auth && tokenRefused) {
      // Comparar e limpar (NFR5.4): só encerra se a sessão ainda for a que fez a chamada.
      sessionStore.end('rejected-token', generation);
      return failure('session-expired');
    }
    // 409: a API entendeu, mas a situação já mudou (batalha encerrada, já aberta...).
    if (response.status === 409) return failure('conflict');
    // 429: passou do limite (senhas erradas, publicações ou fotos do dia).
    if (response.status === 429) return failure('limit');
    if (response.status >= 500) return failure('unavailable');
    return failure('unexpected');
  }

  /**
   * Chamada genérica, também usada pelas próximas partes.
   * @param {object} options
   * @param {string} [options.method]
   * @param {string} options.path caminho a partir do endereço configurado, ex.: `/login`
   * @param {unknown} [options.body] vira JSON; um FormData (envio de foto) vai como está
   * @param {boolean} [options.auth] se precisa de login (anexa o token)
   * @param {(state: 'loading' | 'slow') => void} [options.onState] avisos de demora
   * @param {boolean} [options.discardBody] descarta o corpo de uma resposta de sucesso
   */
  async function request({
    method = 'GET',
    path,
    body,
    auth = false,
    onState,
    discardBody = false,
  }) {
    let url;
    try {
      url = buildUrl(path);
    } catch {
      return failure('unexpected');
    }
    // NFR5.3: qualquer outra origem é recusada antes de enviar; o token nunca sai da API.
    if (url.origin !== base.origin) return failure('unexpected');
    // NFR5.5: o navegador bloquearia de qualquer forma; recusar aqui dá um erro claro.
    if (pageProtocol() === 'https:' && url.protocol === 'http:') return failure('unexpected');

    const headers = { Accept: 'application/json' };
    let generation = null;
    if (auth) {
      const token = sessionStore.token();
      if (!token) return failure('session-expired');
      generation = sessionStore.current().generation;
      headers.Authorization = `Bearer ${token}`;
    }
    const arquivo = body instanceof FormData;
    // Num envio de arquivo é o navegador que escreve o tipo, com a marca que separa as partes.
    if (body !== undefined && !arquivo) headers['Content-Type'] = 'application/json';

    const route = `${method} ${url.pathname.slice(basePath.length) || '/'}`;
    const notify = (state) => {
      try {
        onState?.(state);
      } catch (error) {
        console.error('Erro no retorno de estado da chamada.', error);
      }
    };

    const controller = new AbortController();
    const call = { controller, auth, cause: null };
    pending.add(call);
    const timers = [
      setTimeout(() => notify('loading'), timing.loadingMs),
      setTimeout(() => notify('slow'), timing.slowMs),
      setTimeout(() => {
        call.cause = call.cause ?? 'timeout';
        controller.abort();
      }, timing.timeoutMs),
    ];

    try {
      const response = await fetchImpl(url, {
        method,
        headers,
        body: body === undefined || arquivo ? body : JSON.stringify(body),
        signal: controller.signal,
        // NFR5.1: o que vem de chamada com login (nome, e-mail, pontuação, quiz) fica fora do cache
        // HTTP do navegador. Chamadas abertas seguem o cache padrão.
        ...(auth ? { cache: 'no-store' } : {}),
      });
      const text = await response.text();
      // A sessão terminou enquanto a resposta chegava: ela já não vale para ninguém.
      if (call.cause === 'session') return failure('session-expired');
      return interpret({ response, text, route, auth, generation, discardBody });
    } catch {
      // Falha de rede, tempo de 60 s esgotado ou aborto: a tela mostra "Tentar de novo".
      return failure(call.cause === 'session' ? 'session-expired' : 'unavailable');
    } finally {
      timers.forEach(clearTimeout);
      pending.delete(call);
    }
  }

  return {
    request,

    /** Endereço completo de algo público da API, para usar em `<img>`. Sem token. */
    urlDe(path) {
      return buildUrl(path).href;
    },

    /** POST /register: devolve só `ok`, sem corpo (NFR5.1). */
    register({ name, email, password }, { onState } = {}) {
      return request({
        method: 'POST',
        path: '/register',
        body: { name, email, password },
        onState,
        discardBody: true,
      });
    },

    /** POST /login: em caso de sucesso devolve `{ok: true, data: {token}}`. */
    async login({ email, password }, { onState } = {}) {
      const result = await request({
        method: 'POST',
        path: '/login',
        body: { email, password },
        onState,
      });
      if (!result.ok) return result;
      const token = result.data?.token;
      if (typeof token !== 'string' || token === '') return failure('unexpected');
      return { ok: true, data: { token } };
    },

    /** Para de escutar o SessionStore (usado só em testes). */
    dispose() {
      stopListening();
    },
  };
}
