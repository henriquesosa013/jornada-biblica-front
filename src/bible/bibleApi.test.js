import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createApiClient } from '../shared/apiClient.js';
import { createSessionStore } from '../shared/sessionStore.js';
import { API, server } from '../test/server.js';
import { carregarCapitulos, carregarLivros, carregarVersiculos } from './bibleApi.js';

function makeClient({ signedIn = false } = {}) {
  const sessionStore = createSessionStore();
  if (signedIn) sessionStore.start('token-da-pessoa');
  return createApiClient({ baseUrl: API, sessionStore });
}

describe('bibleApi', () => {
  it('livros voltam na ordem em que a API devolve, sem reordenar', async () => {
    server.use(
      http.get(`${API}/bible/books`, () => HttpResponse.json(['Salmos', 'Gênesis', '1 Samuel'])),
    );

    const result = await carregarLivros(makeClient());

    expect(result).toEqual({ ok: true, data: ['Salmos', 'Gênesis', '1 Samuel'] });
  });

  it('capítulos voltam em ordem numérica e sem repetidos (primeira ocorrência)', async () => {
    server.use(http.get(`${API}/bible/chapters`, () => HttpResponse.json([10, 2, 2, 1, 10])));

    const result = await carregarCapitulos(makeClient(), 'Gênesis');

    expect(result).toEqual({ ok: true, data: [1, 2, 10] });
  });

  it('versículos voltam ordenados por versiculo, com o texto intacto e os repetidos mantidos', async () => {
    const texto = '  No princípio <b>Deus</b> criou…  \n';
    server.use(
      http.get(`${API}/bible/verses`, () =>
        HttpResponse.json([
          { book: 'Gênesis', chapter: 1, versiculo: 2, texto: 'segundo' },
          { book: 'Gênesis', chapter: 1, versiculo: 1, texto },
          { book: 'Gênesis', chapter: 1, versiculo: 2, texto: 'segundo repetido' },
        ]),
      ),
    );

    const result = await carregarVersiculos(makeClient(), 'Gênesis', 1);

    expect(result).toEqual({
      ok: true,
      data: [
        { versiculo: 1, texto },
        { versiculo: 2, texto: 'segundo' },
        { versiculo: 2, texto: 'segundo repetido' },
      ],
    });
  });

  it('um item fora do formato faz o resultado inteiro valer unexpected', async () => {
    server.use(
      http.get(`${API}/bible/books`, () => HttpResponse.json(['Gênesis', 42])),
      http.get(`${API}/bible/chapters`, () => HttpResponse.json([1, '2'])),
      http.get(`${API}/bible/verses`, () =>
        HttpResponse.json([
          { versiculo: 1, texto: 'ok' },
          { versiculo: 2, texto: 7 },
        ]),
      ),
    );
    const client = makeClient();

    expect(await carregarLivros(client)).toEqual({ ok: false, kind: 'unexpected' });
    expect(await carregarCapitulos(client, 'Gênesis')).toEqual({ ok: false, kind: 'unexpected' });
    expect(await carregarVersiculos(client, 'Gênesis', 1)).toEqual({
      ok: false,
      kind: 'unexpected',
    });
  });

  it('corpo que não é lista (objeto, nulo, versiculo fracionário) vale unexpected', async () => {
    server.use(
      http.get(`${API}/bible/books`, () => HttpResponse.json({ erro: 'x' })),
      http.get(`${API}/bible/chapters`, () => HttpResponse.json(null)),
      http.get(`${API}/bible/verses`, () =>
        HttpResponse.json([{ versiculo: 1.5, texto: 'meio' }, null]),
      ),
    );
    const client = makeClient();

    expect(await carregarLivros(client)).toEqual({ ok: false, kind: 'unexpected' });
    expect(await carregarCapitulos(client, 'Gênesis')).toEqual({ ok: false, kind: 'unexpected' });
    expect(await carregarVersiculos(client, 'Gênesis', 1)).toEqual({
      ok: false,
      kind: 'unexpected',
    });
  });

  it('lista vazia é dado vazio, não erro', async () => {
    server.use(
      http.get(`${API}/bible/books`, () => HttpResponse.json([])),
      http.get(`${API}/bible/chapters`, () => HttpResponse.json([])),
      http.get(`${API}/bible/verses`, () => HttpResponse.json([])),
    );
    const client = makeClient();

    expect(await carregarLivros(client)).toEqual({ ok: true, data: [] });
    expect(await carregarCapitulos(client, 'Nada')).toEqual({ ok: true, data: [] });
    expect(await carregarVersiculos(client, 'Nada', 1)).toEqual({ ok: true, data: [] });
  });

  it('unavailable e unexpected do ApiClient passam adiante', async () => {
    server.use(
      http.get(`${API}/bible/books`, () => new HttpResponse(null, { status: 500 })),
      http.get(`${API}/bible/chapters`, () => new HttpResponse(null, { status: 404 })),
      http.get(`${API}/bible/verses`, () => HttpResponse.error()),
    );
    const client = makeClient();

    expect(await carregarLivros(client)).toEqual({ ok: false, kind: 'unavailable' });
    expect(await carregarCapitulos(client, 'Gênesis')).toEqual({ ok: false, kind: 'unexpected' });
    expect(await carregarVersiculos(client, 'Gênesis', 1)).toEqual({
      ok: false,
      kind: 'unavailable',
    });
  });

  it('a consulta sai codificada com &, /, ? e acentos, e o capítulo vai como número', async () => {
    const seen = [];
    server.use(
      http.get(`${API}/bible/chapters`, ({ request }) => {
        seen.push(new URL(request.url));
        return HttpResponse.json([1]);
      }),
      http.get(`${API}/bible/verses`, ({ request }) => {
        seen.push(new URL(request.url));
        return HttpResponse.json([]);
      }),
    );
    const client = makeClient();
    const livro = 'A&B/C? Gênesis=1#x';

    await carregarCapitulos(client, livro);
    await carregarVersiculos(client, livro, 12);

    expect(seen).toHaveLength(2);
    for (const url of seen) {
      expect(url.search.split('&')).toHaveLength(url.pathname.endsWith('verses') ? 2 : 1);
      expect(url.searchParams.get('book')).toBe(livro);
    }
    expect(seen[1].searchParams.get('chapter')).toBe('12');
  });

  it('as chamadas saem sem cabeçalho de autorização, mesmo com sessão ativa', async () => {
    const authorization = [];
    const capture =
      (body) =>
      ({ request }) => {
        authorization.push(request.headers.get('authorization'));
        return HttpResponse.json(body);
      };
    server.use(
      http.get(`${API}/bible/books`, capture([])),
      http.get(`${API}/bible/chapters`, capture([])),
      http.get(`${API}/bible/verses`, capture([])),
    );
    const client = makeClient({ signedIn: true });

    await carregarLivros(client);
    await carregarCapitulos(client, 'Gênesis');
    await carregarVersiculos(client, 'Gênesis', 1);

    expect(authorization).toEqual([null, null, null]);
  });
});
