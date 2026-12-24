import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createApiClient } from '../shared/apiClient.js';
import { createSessionStore } from '../shared/sessionStore.js';
import { API, server, VERSE_OF_DAY } from '../test/server.js';
import { carregarVersiculoDoDia } from './versiculoApi.js';

function cliente({ signedIn = false } = {}) {
  const sessionStore = createSessionStore();
  if (signedIn) sessionStore.start('token-da-pessoa');
  return createApiClient({ baseUrl: API, sessionStore });
}

const responder = (resposta) => server.use(http.get(`${API}/bible/verseday`, () => resposta()));

describe('versiculoApi', () => {
  it('devolve livro, capítulo, número e texto como vieram, sem campos extras', async () => {
    responder(() => HttpResponse.json({ ...VERSE_OF_DAY, _id: 'abc', extra: true }));

    expect(await carregarVersiculoDoDia(cliente())).toEqual({ ok: true, data: VERSE_OF_DAY });
  });

  it.each([
    ['corpo nulo', null],
    ['lista vazia', []],
    ['lista com o versículo', [VERSE_OF_DAY]],
    ['livro vazio', { ...VERSE_OF_DAY, book: '' }],
    ['texto que não é texto', { ...VERSE_OF_DAY, texto: 7 }],
    ['capítulo em texto', { ...VERSE_OF_DAY, chapter: '23' }],
    ['capítulo zero', { ...VERSE_OF_DAY, chapter: 0 }],
    ['número quebrado', { ...VERSE_OF_DAY, versiculo: 1.5 }],
    ['número negativo', { ...VERSE_OF_DAY, versiculo: -1 }],
  ])('formato inválido (%s) vale unexpected', async (_nome, corpo) => {
    responder(() => HttpResponse.json(corpo));

    expect(await carregarVersiculoDoDia(cliente())).toEqual({ ok: false, kind: 'unexpected' });
  });

  it('as falhas do ApiClient passam adiante', async () => {
    responder(() => new HttpResponse(null, { status: 500 }));

    expect(await carregarVersiculoDoDia(cliente())).toEqual({ ok: false, kind: 'unavailable' });
  });

  it('pede o versículo sem token, mesmo com a sessão ativa (NFR5.3)', async () => {
    const autorizacoes = [];
    server.use(
      http.get(`${API}/bible/verseday`, ({ request }) => {
        autorizacoes.push(request.headers.get('authorization'));
        return HttpResponse.json(VERSE_OF_DAY);
      }),
    );

    await carregarVersiculoDoDia(cliente({ signedIn: true }));

    expect(autorizacoes).toEqual([null]);
  });
});
