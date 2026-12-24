import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createApiClient } from '../shared/apiClient.js';
import { createSessionStore } from '../shared/sessionStore.js';
import { API, server, USER_PROFILE } from '../test/server.js';
import { carregarPerfil } from './perfilApi.js';

function cliente() {
  const sessionStore = createSessionStore();
  sessionStore.start('token-da-pessoa');
  return createApiClient({ baseUrl: API, sessionStore });
}

const responder = (resposta) => server.use(http.get(`${API}/users/me`, () => resposta()));

describe('perfilApi', () => {
  it('envia o token e devolve só name, email e score (NFR5.9)', async () => {
    let autorizacao = null;
    server.use(
      http.get(`${API}/users/me`, ({ request }) => {
        autorizacao = request.headers.get('authorization');
        return HttpResponse.json({ ...USER_PROFILE, _id: '1', password: 'segredo' });
      }),
    );

    const { name, email, score } = USER_PROFILE;
    expect(await carregarPerfil(cliente())).toEqual({ ok: true, data: { name, email, score } });
    expect(autorizacao).toBe('Bearer token-da-pessoa');
  });

  it.each([
    ['corpo nulo', null],
    ['lista', [USER_PROFILE]],
    ['sem nome', { email: 'ana@exemplo.com', score: 1 }],
    ['e-mail que não é texto', { ...USER_PROFILE, email: 5 }],
    ['pontuação em texto', { ...USER_PROFILE, score: '12' }],
    ['pontuação quebrada', { ...USER_PROFILE, score: 1.5 }],
  ])('formato inválido (%s) vale unexpected', async (_nome, corpo) => {
    responder(() => HttpResponse.json(corpo));

    expect(await carregarPerfil(cliente())).toEqual({ ok: false, kind: 'unexpected' });
  });

  it('as falhas do ApiClient passam adiante, inclusive o fim da sessão', async () => {
    responder(() => new HttpResponse(null, { status: 503 }));
    expect(await carregarPerfil(cliente())).toEqual({ ok: false, kind: 'unavailable' });

    responder(() => new HttpResponse(null, { status: 401 }));
    expect(await carregarPerfil(cliente())).toEqual({ ok: false, kind: 'session-expired' });
  });
});
