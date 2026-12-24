import { afterEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { API, server } from '../test/server.js';
import { createApiClient } from './apiClient.js';
import { createSessionStore } from './sessionStore.js';

function setup({ signedIn = false, ...options } = {}) {
  const sessionStore = createSessionStore();
  if (signedIn) sessionStore.start('token-da-pessoa');
  const apiClient = createApiClient({ baseUrl: API, sessionStore, ...options });
  return { sessionStore, apiClient };
}

// fetch que nunca responde sozinho, mas respeita o cancelamento (como o de verdade).
function hangingFetch() {
  return vi.fn(
    (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () =>
          reject(new DOMException('Cancelado', 'AbortError')),
        );
      }),
  );
}

// fetch cuja resposta é entregue pelo teste, no momento escolhido.
function deferredFetch() {
  const resolvers = [];
  const fetchImpl = vi.fn(
    () =>
      new Promise((resolve) => {
        resolvers.push(resolve);
      }),
  );
  return { fetchImpl, respond: (index, response) => resolvers[index](response) };
}

afterEach(() => {
  vi.useRealTimers();
});

const email = 'ana@exemplo.com';

describe('ApiClient: mapeamento de resultados', () => {
  const cases = [
    {
      nome: 'POST /register 201 vira ok e descarta o corpo',
      handler: http.post(`${API}/register`, () =>
        HttpResponse.json({ name: 'Ana', email, password: 'segredo' }, { status: 201 }),
      ),
      chamar: (c) => c.register({ name: 'Ana', email, password: 'segredo' }),
      esperado: { ok: true, data: null },
    },
    {
      nome: 'POST /register 400 "usuario ja existe" vira email-in-use',
      handler: http.post(`${API}/register`, () =>
        HttpResponse.json({ erro: 'usuario ja existe' }, { status: 400 }),
      ),
      chamar: (c) => c.register({ name: 'Ana', email, password: 'x' }),
      esperado: { ok: false, kind: 'email-in-use' },
    },
    {
      nome: 'POST /register 400 com outro texto vira unexpected',
      handler: http.post(`${API}/register`, () =>
        HttpResponse.json({ erro: 'outra coisa' }, { status: 400 }),
      ),
      chamar: (c) => c.register({ name: 'Ana', email, password: 'x' }),
      esperado: { ok: false, kind: 'unexpected' },
    },
    {
      nome: 'POST /login 200 com token vira ok com o token',
      handler: http.post(`${API}/login`, () => HttpResponse.json({ token: 'abc' })),
      chamar: (c) => c.login({ email, password: 'x' }),
      esperado: { ok: true, data: { token: 'abc' } },
    },
    {
      nome: 'POST /login 200 sem token vira unexpected',
      handler: http.post(`${API}/login`, () => HttpResponse.json({})),
      chamar: (c) => c.login({ email, password: 'x' }),
      esperado: { ok: false, kind: 'unexpected' },
    },
    {
      nome: 'POST /login 404 vira bad-credentials',
      handler: http.post(`${API}/login`, () => new HttpResponse(null, { status: 404 })),
      chamar: (c) => c.login({ email, password: 'x' }),
      esperado: { ok: false, kind: 'bad-credentials' },
    },
    {
      nome: 'POST /login 400 (senha incorreta) vira bad-credentials',
      handler: http.post(`${API}/login`, () =>
        HttpResponse.json({ erro: 'senha incorreta' }, { status: 400 }),
      ),
      chamar: (c) => c.login({ email, password: 'x' }),
      esperado: { ok: false, kind: 'bad-credentials' },
    },
    {
      nome: 'rota protegida 401 vira session-expired',
      handler: http.get(`${API}/users/me`, () => new HttpResponse(null, { status: 401 })),
      chamar: (c) => c.request({ path: '/users/me', auth: true }),
      esperado: { ok: false, kind: 'session-expired' },
      encerraSessao: true,
    },
    {
      nome: 'rota protegida 400 "erro no token" vira session-expired',
      handler: http.get(`${API}/users/me`, () =>
        HttpResponse.json({ mensagem: 'erro no token' }, { status: 400 }),
      ),
      chamar: (c) => c.request({ path: '/users/me', auth: true }),
      esperado: { ok: false, kind: 'session-expired' },
      encerraSessao: true,
    },
    {
      nome: 'rota protegida 400 de outro texto vira unexpected e não encerra a sessão',
      handler: http.get(`${API}/users/me`, () =>
        HttpResponse.json({ mensagem: 'outra mensagem' }, { status: 400 }),
      ),
      chamar: (c) => c.request({ path: '/users/me', auth: true }),
      esperado: { ok: false, kind: 'unexpected' },
    },
    {
      nome: 'POST /questions/answer 400 "já respondeu" vira already-answered sem pedir login',
      handler: http.post(`${API}/questions/answer`, () =>
        HttpResponse.json({ erro: 'você já respondeu essa pergunta' }, { status: 400 }),
      ),
      chamar: (c) =>
        c.request({
          method: 'POST',
          path: '/questions/answer',
          body: { questionid: '1', answer: 0 },
          auth: true,
        }),
      esperado: { ok: false, kind: 'already-answered' },
    },
    {
      nome: '5xx vira unavailable',
      handler: http.get(`${API}/bible/books`, () => new HttpResponse(null, { status: 503 })),
      chamar: (c) => c.request({ path: '/bible/books' }),
      esperado: { ok: false, kind: 'unavailable' },
    },
    {
      nome: 'falha de rede vira unavailable',
      handler: http.get(`${API}/bible/books`, () => HttpResponse.error()),
      chamar: (c) => c.request({ path: '/bible/books' }),
      esperado: { ok: false, kind: 'unavailable' },
    },
    {
      nome: 'outro código vira unexpected',
      handler: http.get(`${API}/bible/books`, () => new HttpResponse('?', { status: 418 })),
      chamar: (c) => c.request({ path: '/bible/books' }),
      esperado: { ok: false, kind: 'unexpected' },
    },
    {
      nome: '401 em rota aberta (sem login) vira unexpected',
      handler: http.get(`${API}/bible/books`, () => new HttpResponse(null, { status: 401 })),
      chamar: (c) => c.request({ path: '/bible/books' }),
      esperado: { ok: false, kind: 'unexpected' },
    },
  ];

  it.each(cases)('$nome', async ({ handler, chamar, esperado, encerraSessao = false }) => {
    server.use(handler);
    const { apiClient, sessionStore } = setup({ signedIn: true });

    expect(await chamar(apiClient)).toEqual(esperado);

    expect(sessionStore.current().status).toBe(encerraSessao ? 'signed-out' : 'signed-in');
    if (encerraSessao) expect(sessionStore.current().reason).toBe('rejected-token');
  });

  it('descarta o corpo do cadastro: a senha devolvida pela API não chega a ninguém', async () => {
    server.use(
      http.post(`${API}/register`, () =>
        HttpResponse.json({ name: 'Ana', email, password: 'senha-secreta' }, { status: 201 }),
      ),
    );
    const { apiClient } = setup();

    const result = await apiClient.register({ name: 'Ana', email, password: 'senha-secreta' });

    expect(JSON.stringify(result)).not.toContain('senha-secreta');
  });
});

describe('ApiClient: tempos (NFR1.1 a NFR1.3)', () => {
  it('avisa loading a 1 s e slow a 5 s, e aborta aos 60 s devolvendo unavailable', async () => {
    vi.useFakeTimers();
    const fetchImpl = hangingFetch();
    const { apiClient } = setup({ fetchImpl });
    const states = [];

    const pending = apiClient.request({ path: '/bible/books', onState: (s) => states.push(s) });

    await vi.advanceTimersByTimeAsync(999);
    expect(states).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(states).toEqual(['loading']);
    await vi.advanceTimersByTimeAsync(4000);
    expect(states).toEqual(['loading', 'slow']);
    expect(fetchImpl.mock.calls[0][1].signal.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(55000);
    expect(fetchImpl.mock.calls[0][1].signal.aborted).toBe(true);
    expect(await pending).toEqual({ ok: false, kind: 'unavailable' });
  });

  it('quando a resposta chega antes, nenhum aviso de demora é dado depois', async () => {
    vi.useFakeTimers();
    const { fetchImpl, respond } = deferredFetch();
    const { apiClient } = setup({ fetchImpl });
    const states = [];

    const pending = apiClient.request({ path: '/bible/books', onState: (s) => states.push(s) });
    respond(0, new Response('[]', { status: 200 }));
    expect(await pending).toEqual({ ok: true, data: [] });
    await vi.advanceTimersByTimeAsync(70000);

    expect(states).toEqual([]);
  });
});

describe('ApiClient: origem e protocolo (NFR5.3, NFR5.5)', () => {
  it('anexa a autorização só na origem configurada e recusa qualquer outra antes de enviar', async () => {
    let authorization = null;
    server.use(
      http.get(`${API}/users/me`, ({ request }) => {
        authorization = request.headers.get('authorization');
        return HttpResponse.json({ name: 'Ana' });
      }),
    );
    const fetchImpl = vi.fn((...args) => globalThis.fetch(...args));
    const { apiClient } = setup({ signedIn: true, fetchImpl });

    expect(await apiClient.request({ path: '/users/me', auth: true })).toEqual({
      ok: true,
      data: { name: 'Ana' },
    });
    expect(authorization).toBe('Bearer token-da-pessoa');

    fetchImpl.mockClear();
    for (const alheio of [
      'https://outro.exemplo/users/me',
      '//outro.exemplo/x',
      'http://localhost:3001/x',
    ]) {
      expect(await apiClient.request({ path: alheio, auth: true })).toEqual({
        ok: false,
        kind: 'unexpected',
      });
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('recusa chamar um endereço http quando a página foi aberta por https', async () => {
    const fetchImpl = vi.fn();
    const { apiClient } = setup({ fetchImpl, pageProtocol: () => 'https:' });

    expect(await apiClient.login({ email: 'a@b.co', password: 'x' })).toEqual({
      ok: false,
      kind: 'unexpected',
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('chamada protegida sem token devolve session-expired sem chamar a rede', async () => {
    const fetchImpl = vi.fn();
    const { apiClient } = setup({ fetchImpl });

    expect(await apiClient.request({ path: '/users/me', auth: true })).toEqual({
      ok: false,
      kind: 'session-expired',
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('ApiClient: cache do navegador (NFR5.1)', () => {
  it('só as chamadas com login saem com cache "no-store"', async () => {
    const fetchImpl = vi.fn(async () => new Response('{}', { status: 200 }));
    const { apiClient } = setup({ signedIn: true, fetchImpl });

    await apiClient.request({ path: '/users/me', auth: true });
    await apiClient.request({ path: '/bible/verseday' });

    expect(fetchImpl.mock.calls[0][1].cache).toBe('no-store');
    expect(fetchImpl.mock.calls[1][1]).not.toHaveProperty('cache');
  });
});

describe('ApiClient: fim de sessão (NFR5.4)', () => {
  it('duas recusas simultâneas encerram a sessão uma única vez', async () => {
    const { fetchImpl, respond } = deferredFetch();
    const { apiClient, sessionStore } = setup({ signedIn: true, fetchImpl });
    const fins = [];
    sessionStore.subscribe((state) => {
      if (state.status === 'signed-out') fins.push(state.reason);
    });

    const a = apiClient.request({ path: '/users/me', auth: true });
    const b = apiClient.request({ path: '/users/me', auth: true });
    respond(0, new Response(null, { status: 401 }));
    respond(1, new Response(null, { status: 401 }));

    expect(await Promise.all([a, b])).toEqual([
      { ok: false, kind: 'session-expired' },
      { ok: false, kind: 'session-expired' },
    ]);
    expect(fins).toEqual(['rejected-token']);
  });

  it('a recusa de uma sessão antiga não derruba a sessão nova', async () => {
    const { fetchImpl, respond } = deferredFetch();
    const { apiClient, sessionStore } = setup({ signedIn: true, fetchImpl });

    const antiga = apiClient.request({ path: '/users/me', auth: true });
    sessionStore.start('token-novo');
    respond(0, new Response(null, { status: 401 }));

    expect(await antiga).toEqual({ ok: false, kind: 'session-expired' });
    expect(sessionStore.current().status).toBe('signed-in');
    expect(sessionStore.token()).toBe('token-novo');
  });

  it('ao encerrar a sessão, as chamadas protegidas pendentes são abortadas', async () => {
    const fetchImpl = hangingFetch();
    const { apiClient, sessionStore } = setup({ signedIn: true, fetchImpl });

    const pending = apiClient.request({ path: '/users/me', auth: true });
    sessionStore.end('logout');

    expect(await pending).toEqual({ ok: false, kind: 'session-expired' });
    expect(fetchImpl.mock.calls[0][1].signal.aborted).toBe(true);
    expect(sessionStore.current().reason).toBe('logout');
    apiClient.dispose();
  });
});
