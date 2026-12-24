import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server } from '../test/server.js';
import { guardarLeitura, LEITURA_KEY, lerLeitura } from './leituraGuardada.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('leitura guardada', () => {
  it('guarda só o livro e o capítulo, e lê de volta', () => {
    expect(lerLeitura()).toBeNull();
    guardarLeitura({ livro: 'Salmos', capitulo: 23, nome: 'Ana' });
    expect(window.localStorage.getItem(LEITURA_KEY)).toBe('{"livro":"Salmos","capitulo":23}');
    expect(lerLeitura()).toEqual({ livro: 'Salmos', capitulo: 23 });
  });

  it.each([
    '{quebrado',
    'null',
    '[]',
    '{"livro":"","capitulo":1}',
    '{"livro":"João"}',
    '{"livro":"João","capitulo":"1"}',
    '{"livro":"João","capitulo":0}',
  ])('ignora o que não reconhece: %s', (texto) => {
    window.localStorage.setItem(LEITURA_KEY, texto);
    expect(lerLeitura()).toBeNull();
  });

  it('navegador que recusa guardar não quebra a leitura', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(() => guardarLeitura({ livro: 'João', capitulo: 1 })).not.toThrow();
  });

  it('abrir um capítulo guarda; falha e capítulo vazio não', async () => {
    const { unmount } = renderApp({ route: '/biblia/G%C3%AAnesis/2' });
    await waitFor(() => expect(lerLeitura()).toEqual({ livro: 'Gênesis', capitulo: 2 }));
    unmount();

    const vazio = renderApp({ route: '/biblia/G%C3%AAnesis/99' });
    await screen.findByText('Nenhum versículo encontrado para este capítulo.');
    vazio.unmount();

    server.use(http.get(`${API}/bible/verses`, () => HttpResponse.error()));
    renderApp({ route: '/biblia/G%C3%AAnesis/3' });
    await screen.findByTestId('estado-erro');
    expect(lerLeitura()).toEqual({ livro: 'Gênesis', capitulo: 2 });
  });
});
